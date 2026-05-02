import os
from flask import Flask, jsonify, request, make_response
from flask_cors import CORS
from flask_migrate import Migrate
from pymongo import MongoClient
import bcrypt   # ✅ added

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
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or 'your_super_secret_key_here'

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

    # ------------------ HELPERS ------------------
    @app.before_request
    def log_request_info():
        if request.path.startswith('/api'):
            print(f"{request.method} {request.path} from {request.origin}")

    def _build_cors_preflight_response():
        response = make_response()
        origin = request.headers.get('Origin')
        response.headers.add("Access-Control-Allow-Origin", origin if origin else "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
        response.headers.add("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS")
        response.headers.add("Access-Control-Allow-Credentials", "true")
        return response

    # ------------------ AUTH ROUTES (SQL) ------------------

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
    app = create_app()
    app.run(debug=True, host='127.0.0.1', port=5000)