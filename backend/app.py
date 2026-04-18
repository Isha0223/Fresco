import os
from flask import Flask, jsonify, request  # Added 'request' here to fix your error
from flask_cors import CORS
from models import db 

def create_app():
    app = Flask(__name__)

    # ------------------ CONFIGURATION ------------------
    basedir = os.path.abspath(os.path.dirname(__file__))
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'fresco.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JSON_SORT_KEYS'] = False 
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or 'your_super_secret_key_here'

    # ------------------ EXTENSIONS ------------------
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)

    # ------------------ DATABASE INITIALIZATION ------------------
    with app.app_context():
        try:
            # We import specific models here so SQLAlchemy registers them before create_all()
            from models.user import User
            db.create_all()
            print("✅ Success: fresco.db tables verified/created.")
        except Exception as e:
            print(f"❌ Database error: {e}")

    # ------------------ REGISTER BLUEPRINTS ------------------
    try:
        from controllers.auth_controller import auth_bp
        from controllers.user_controller import user_bp
        from controllers.food_controller import food_bp
        from controllers.ai_controller import ai_bp
        from controllers.admin_controller import admin_bp
        from controllers.ngo_controller import ngo_bp
        from controllers.caterer_controller import caterer_bp
        from controllers.booking import booking_bp
        from controllers.notifications import notifications_bp
        from controllers.dashboard_controller import dashboard_bp
        from routes.authenticity import authenticity_bp

        blueprints = [
            (auth_bp, '/api/auth'),
            (user_bp, '/api/user'),
            (food_bp, '/api/food'),
            (ai_bp, '/api/ai'),
            (admin_bp, '/api/admin'),
            (ngo_bp, '/api/ngo'),
            (caterer_bp, '/api/caterer'),
            (booking_bp, '/api/booking'),
            (notifications_bp, '/api/notifications'),
            (dashboard_bp, '/api/dashboard'),
            (authenticity_bp, '/api/authenticity')
        ]

        for bp, prefix in blueprints:
            app.register_blueprint(bp, url_prefix=prefix)
        
        print(f"✅ Registered {len(blueprints)} Blueprints successfully.")
        
    except ImportError as e:
        print(f"⚠️ Blueprint import error: {e}")

    # ------------------ GLOBAL ROUTES ------------------
    @app.route('/')
    def status():
        return jsonify({
            "status": "Healthy", 
            "message": "🚀 Fresco Backend is Live!",
            "version": "1.0.0"
        }), 200

    @app.errorhandler(404)
    def resource_not_found(e):
        # 'request' is now defined and will work here
        return jsonify({
            "error": "Resource Not Found", 
            "path": request.path
        }), 404

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"error": "Internal Server Error"}), 500

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)