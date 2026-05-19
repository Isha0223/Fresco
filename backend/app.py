import os
import logging
from flask import Flask, jsonify, request, make_response
from flask_cors import CORS
from flask_migrate import Migrate
from pymongo import MongoClient
import bcrypt   # ✅ added

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Import SQLAlchemy db and models
from models import db
import models

# ------------------ MONGODB SETUP ------------------
from database import users_collection, db as mongo_db


def create_app():
    app = Flask(__name__)

    # ------------------ CONFIGURATION ------------------
    basedir = os.path.abspath(os.path.dirname(__file__))
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(basedir, 'fresco.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JSON_SORT_KEYS'] = False
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or 'your_super_secret_key_32_bytes_min_required_sha256'

    # ------------------ EXTENSIONS ------------------
    CORS(app,
         supports_credentials=True,
         origins=[
             "http://localhost:3000",
             "http://127.0.0.1:3000",
             "http://localhost:3001",
             "http://127.0.0.1:3001"
         ])

    db.init_app(app)
    migrate = Migrate(app, db)

    # Register blueprints
    from controllers import register_blueprints
    register_blueprints(app)

    # ------------------ DATABASE INIT ------------------
    with app.app_context():
        try:
            db.create_all()
            print("[SUCCESS] SQL Database ready")
        except Exception as e:
            print(f"[ERROR] SQL init error: {e}")

    def _build_cors_preflight_response():
        response = make_response()
        origin = request.headers.get('Origin')
        response.headers.add("Access-Control-Allow-Origin", origin if origin else "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
        response.headers.add("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS")
        response.headers.add("Access-Control-Allow-Credentials", "true")
        return response

    # ------------------ AUTH ROUTES (SQL) ------------------

    @app.route('/api/auth/reset-password', methods=['POST'])
    def reset_password_fallback():
        data = request.get_json()
        if not data:
            return jsonify({"message": "No data provided"}), 400

        email = data.get('email', '').strip().lower()
        password = data.get('password')

        if not email or not password:
            return jsonify({"message": "Missing email or password"}), 400

        if len(password) < 6:
            return jsonify({"message": "Password must be at least 6 characters"}), 400

        user = models.User.query.filter_by(email=email).first()

        if not user and users_collection is not None:
            try:
                legacy_user = users_collection.find_one({"email": email})
                if legacy_user:
                    user = models.User(
                        name=legacy_user.get('name', email.split('@')[0]),
                        email=email,
                        phone=legacy_user.get('phone'),
                        role=legacy_user.get('role', 'User'),
                        username=legacy_user.get('username', email.split('@')[0]),
                        status=legacy_user.get('status', 'Active')
                    )
                    db.session.add(user)
            except Exception as mongo_err:
                print(f"[WARNING] MongoDB query failed in fallback reset-password: {mongo_err}")

        if not user:
            return jsonify({"message": "No account found with this email"}), 404

        try:
            user.set_password(password)
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            return jsonify({"message": "Database error", "details": str(e)}), 500

        if users_collection is not None:
            try:
                users_collection.update_one(
                    {"email": user.email},
                    {"$set": {
                        "name": user.name,
                        "email": user.email,
                        "password": user.password,
                        "role": user.role,
                        "phone": user.phone,
                        "status": user.status
                    }},
                    upsert=True
                )
            except Exception as mongo_err:
                print(f"[WARNING] MongoDB user sync failed in fallback reset-password: {mongo_err}")

        return jsonify({"message": "Password reset successfully. You can now sign in with your new password."}), 200


    # ------------------ AUTH ROUTES (MongoDB) ------------------

    # ------------------ HOME ------------------

    @app.route('/')
    def home():
        return jsonify({
            "status": "Healthy",
            "message": "🚀 Fresco Backend Running (SQL + MongoDB)"
        }), 200

    return app


# ------------------ RUN ------------------
if __name__ == '__main__':
    logging.getLogger('werkzeug').setLevel(logging.ERROR)
    app = create_app()
    print("[SERVER] Fresco backend running at http://127.0.0.1:5000")
    app.run(debug=True, use_reloader=False, host='127.0.0.1', port=5000)
