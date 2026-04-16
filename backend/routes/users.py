from flask import Blueprint, jsonify, request
from models import db, User

# Blueprint for user-related routes
users_bp = Blueprint('users', __name__)

# ------------------ GET USERS ------------------
@users_bp.route('/api/users', methods=['GET'])
def get_users():
    """
    Fetch users with optional role filter.
    Example: /api/users?role=Caterer or /api/users?role=All
    """
    role = request.args.get('role', 'All')

    if role and role != 'All':
        users = User.query.filter_by(role=role).all()
    else:
        users = User.query.all()

    return jsonify([
        {
            "id": u.id,
            "name": u.name,
            "role": u.role,
            "status": u.status,
            "verified": u.verified,
            "created_at": u.created_at.isoformat() if u.created_at else None
        } for u in users
    ]), 200


# ------------------ GET SINGLE USER ------------------
@users_bp.route('/api/users/<int:user_id>', methods=['GET'])
def get_single_user(user_id):
    """
    Fetch details for a specific user.
    """
    user = User.query.get_or_404(user_id)

    return jsonify({
        "id": user.id,
        "name": user.name,
        "role": user.role,
        "status": user.status,
        "verified": user.verified,
        "created_at": user.created_at.isoformat() if user.created_at else None
    }), 200


# ------------------ ADD USER ------------------
@users_bp.route('/api/users', methods=['POST'])
def add_user():
    """
    Create a new user profile.
    Expects: {"name": "string", "role": "string"}
    """
    data = request.get_json()

    if not data or not data.get('name') or not data.get('role'):
        return jsonify({"error": "Name and role are required fields"}), 400

    new_user = User(
        name=data['name'],
        role=data['role'],
        status='Active',
        verified=False
    )

    try:
        db.session.add(new_user)
        db.session.commit()
        return jsonify({"message": "User created successfully", "id": new_user.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Could not create user", "details": str(e)}), 500


# ------------------ BLOCK / UNBLOCK USER ------------------
@users_bp.route('/api/users/block/<int:user_id>', methods=['POST'])
def toggle_block_user(user_id):
    """
    Toggles user between 'Active' and 'Blocked' status.
    """
    user = User.query.get_or_404(user_id)

    user.status = 'Blocked' if user.status != 'Blocked' else 'Active'
    db.session.commit()

    return jsonify({
        "message": f"User {user.name} status updated",
        "new_status": user.status
    }), 200


# ------------------ VERIFY / UNVERIFY USER ------------------
@users_bp.route('/api/users/toggle-verify/<int:user_id>', methods=['POST'])
def toggle_verify(user_id):
    """
    Toggles the verified Boolean (True/False).
    """
    user = User.query.get_or_404(user_id)

    user.verified = not user.verified
    db.session.commit()

    return jsonify({
        "message": f"Verification for {user.name} toggled",
        "verified": user.verified
    }), 200


# ------------------ DELETE USER ------------------
@users_bp.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    """
    Permanently removes a user from the database.
    """
    user = User.query.get_or_404(user_id)

    try:
        db.session.delete(user)
        db.session.commit()
        return jsonify({"message": f"User {user.name} deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Delete failed", "details": str(e)}), 500