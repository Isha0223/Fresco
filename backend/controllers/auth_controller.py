import jwt
import datetime
from flask import Blueprint, request, jsonify
from models.user import User  # Ensure this file exists in models/ folder
from models import db

auth_bp = Blueprint('auth', __name__)
SECRET_KEY = "your_super_secret_key" 

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({"message": "Missing email or password"}), 400

    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({"message": "User already exists"}), 400
    
    new_user = User(username=data.get('username'), email=data.get('email'))
    new_user.set_password(data.get('password'))
    
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "User registered successfully"}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data.get('email')).first()

    if user and user.check_password(data.get('password')):
        # Using modern timezone-aware datetime
        expiration = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
        
        token = jwt.encode({
            'user_id': user.id,
            'exp': expiration
        }, SECRET_KEY, algorithm="HS256")
        
        return jsonify({
            "token": token,
            "user": {
                "id": user.id, 
                "username": user.username,
                "email": user.email
            }
        }), 200

    return jsonify({"message": "Invalid credentials"}), 401