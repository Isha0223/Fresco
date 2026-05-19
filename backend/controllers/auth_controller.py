import jwt
import datetime
import bcrypt
from flask import Blueprint, request, jsonify
from models.user import User  
from models import db
from database import users_collection # ✅ Sync with MongoDB for AI features

auth_bp = Blueprint('auth', __name__)
SECRET_KEY = "your_super_secret_key_32_bytes_min_required_sha256" 

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided"}), 400

    email = data.get('email', '').strip().lower()
    password = data.get('password')
    role = data.get('role')

    if not email or not password or not role:
        return jsonify({"message": "Missing email, password, or role"}), 400

    # Ensure email is unique across the entire system
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "User with this email already exists"}), 400
    
    new_user = User(
        name=data.get('name', email.split('@')[0]),
        email=email,
        phone=data.get('phone'),
        role=role,
        username=data.get('username', email.split('@')[0])
    )
    new_user.set_password(password)
    
    try:
        db.session.add(new_user)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Database error", "details": str(e)}), 500
        
    # ✅ Sync with MongoDB for AI Image Scanning & Logistics (non-blocking fallback)
    if users_collection is not None:
        try:
            users_collection.update_one(
                {"email": new_user.email},
                {"$set": {
                    "name": new_user.name,
                    "email": new_user.email,
                    "password": new_user.password, # SQLite hash (Werkzeug)
                    "role": new_user.role,
                    "phone": new_user.phone,
                    "status": "Active"
                }},
                upsert=True
            )
        except Exception as mongo_err:
            print(f"[WARNING] MongoDB user sync failed during registration: {mongo_err}")
        
    return jsonify({"message": "User registered successfully", "user": {"id": new_user.id, "name": new_user.name, "role": new_user.role}}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided"}), 400

    email = data.get('email', '').strip().lower()
    password = data.get('password')
    role = data.get('role')

    if not email or not password:
        return jsonify({"message": "Missing email or password"}), 400

    # 1. Primary Auth: Check SQLite
    user = User.query.filter_by(email=email).first()
    
    # 2. Secondary Auth: Fallback to MongoDB (Migration logic for legacy users)
    if not user and users_collection is not None:
        try:
            legacy_user = users_collection.find_one({"email": email})
            if legacy_user:
                # Check password using legacy Bcrypt (previously used in app.py)
                stored_hash = legacy_user.get('password')
                try:
                    if bcrypt.checkpw(password.encode('utf-8'), stored_hash.encode('utf-8')):
                        # MIGRATION: User exists in Mongo but not SQL. Create SQL record.
                        user = User(
                            name=legacy_user.get('name', email.split('@')[0]),
                            email=email,
                            role=legacy_user.get('role', 'User'),
                            status='Active'
                        )
                        user.set_password(password) # Re-hash with Werkzeug
                        db.session.add(user)
                        db.session.commit()
                        print(f"[MIGRATION] User {email} migrated from Mongo to SQL successfully.")
                except Exception as e:
                    print(f"[ERROR] Legacy login failed for {email}: {e}")
        except Exception as mongo_err:
            print(f"[WARNING] MongoDB query failed during login fallback: {mongo_err}")

    # 3. Final Verification
    is_authenticated = False
    if user:
        try:
            # Try Werkzeug Hashing (Standard)
            if user.check_password(password):
                is_authenticated = True
            # Try Bcrypt Fallback (for SQL users created by old app.py)
            elif bcrypt.checkpw(password.encode('utf-8'), user.password.encode('utf-8')):
                is_authenticated = True
                # Migrate to Werkzeug for future speed
                user.set_password(password)
                db.session.commit()
            # Try Plain-Text Fallback (Last resort for manual DB entries)
            elif user.password == password:
                is_authenticated = True
                # Automatically hash it now
                user.set_password(password)
                db.session.commit()
                print(f"[SECURITY] Plain-text password for {email} has been hashed.")
        except Exception as e:
            # If Bcrypt check fails because of format, or other errors, check plain text
            if user.password == password:
                is_authenticated = True
                user.set_password(password)
                db.session.commit()

    if is_authenticated:
        # If an older client sends a role, keep the helpful mismatch message.
        if role:
            user_role = user.role.lower() if user.role else ''
            login_role = role.lower()
            
            if user_role != login_role:
                return jsonify({"message": f"Wait! You are registered as an '{user.role.upper()}'. Please select '{user.role.upper()}' from the dropdown."}), 401
        
        # Success logic continues...
        
        # Using modern timezone-aware datetime
        expiration = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
        
        token = jwt.encode({
            'user_id': user.id,
            'role': user.role,
            'exp': expiration
        }, SECRET_KEY, algorithm="HS256")
        
        return jsonify({
            "token": token,
            "user": {
                "id": user.id, 
                "name": user.name,
                "email": user.email,
                "role": user.role # This role is what the frontend will use for redirection
            }
        }), 200

    return jsonify({"message": "Invalid email or password"}), 401

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided"}), 400

    email = data.get('email', '').strip().lower()
    password = data.get('password')

    if not email or not password:
        return jsonify({"message": "Missing email or password"}), 400

    if len(password) < 6:
        return jsonify({"message": "Password must be at least 6 characters"}), 400

    user = User.query.filter_by(email=email).first()

    if not user and users_collection is not None:
        try:
            legacy_user = users_collection.find_one({"email": email})
            if legacy_user:
                user = User(
                    name=legacy_user.get('name', email.split('@')[0]),
                    email=email,
                    phone=legacy_user.get('phone'),
                    role=legacy_user.get('role', 'User'),
                    username=legacy_user.get('username', email.split('@')[0]),
                    status=legacy_user.get('status', 'Active')
                )
                db.session.add(user)
        except Exception as mongo_err:
            print(f"[WARNING] MongoDB query failed during password reset fallback: {mongo_err}")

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
            print(f"[WARNING] MongoDB user sync failed during password reset: {mongo_err}")

    return jsonify({"message": "Password reset successfully. You can now sign in with your new password."}), 200
