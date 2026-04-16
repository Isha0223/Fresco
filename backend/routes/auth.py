from flask import Blueprint, request, jsonify
from models import db, User

# Define the Blueprint
auth_bp = Blueprint('auth', __name__)

# ------------------ USER SIGNUP ------------------
@auth_bp.route('/signup', methods=['POST'])
def signup():
    """
    Handles user registration. 
    Expects JSON: { "name": "...", "email": "...", "password": "...", "role": "..." }
    """
    data = request.json
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({"error": "Missing email or password"}), 400
    
    # Check if user already exists
    existing_user = User.query.filter_by(email=data['email']).first()
    if existing_user:
        return jsonify({"error": "An account with this email already exists"}), 400

    # Create new user instance
    new_user = User(
        name=data.get('name', 'New User'),
        email=data.get('email'),
        password=data.get('password'), # Note: Use werkzeug.security in production
        role=data.get('role', 'User'), 
        status='Active'
    )

    try:
        db.session.add(new_user)
        db.session.commit()
        return jsonify({
            "message": "Registration successful!",
            "user": {
                "id": new_user.id, 
                "name": new_user.name, 
                "role": new_user.role
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error occurred", "details": str(e)}), 500


# ------------------ USER LOGIN ------------------
@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Handles user login.
    Expects JSON: { "email": "...", "password": "..." }
    """
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400

    email = data.get('email')
    password = data.get('password')

    # Find user by email
    user = User.query.filter_by(email=email).first()

    # Verify user exists and password matches
    if user and user.password == password:
        # Check if account is restricted (Support for Admin Dashboard 'Block' feature)
        if user.status == 'Blocked':
            return jsonify({"error": "Your account has been blocked by the admin"}), 403
            
        return jsonify({
            "message": "Login successful",
            "user": {
                "id": user.id,
                "name": user.name,
                "role": user.role,
                "status": user.status
            }
        }), 200
    
    return jsonify({"error": "Invalid email or password"}), 401


# ------------------ USER LOGOUT ------------------
@auth_bp.route('/logout', methods=['POST'])
def logout():
    """
    Endpoint for clearing sessions. 
    Frontend will clear localStorage/Context.
    """
    return jsonify({"message": "Logged out successfully"}), 200


# ------------------ PROFILE / SESSION CHECK ------------------
@auth_bp.route('/me/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    """
    Fetch current user details to keep the frontend state synced.
    Used by AuthContext.js on page refresh.
    """
    user = User.query.get_or_404(user_id)
    return jsonify({
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "status": user.status,
        "verified": user.verified
    }), 200