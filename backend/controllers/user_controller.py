from flask import Blueprint, jsonify, request
from database import users_collection  # Import the connection from your database.py

user_bp = Blueprint('user', __name__)

# --- CREATE: Add a volunteer ---
@user_bp.route('/setup_volunteer', methods=['POST'])
def setup_volunteer():
    # Data matching your Dashboard UI
    data = {
        "name": "Ravi",
        "role": "Volunteer",
        "city": "Hubli",
        "status": "Available"  # Matches the 'Available' tag in your UI
    }

    try:
        # Insert the data
        users_collection.insert_one(data)
        
        # Verify immediately
        user = users_collection.find_one({"name": "Ravi"})
        if user:
            user['_id'] = str(user['_id'])
            return jsonify({"message": "Volunteer Ravi added!", "data": user}), 201
        return jsonify({"error": "Insertion failed"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- READ: Get all volunteers ---
@user_bp.route('/volunteers', methods=['GET'])
def get_all_volunteers():
    """Route to fetch all volunteers for the Dashboard cards."""
    try:
        volunteers = list(users_collection.find({"role": "Volunteer"}))
        for v in volunteers:
            v['_id'] = str(v['_id'])
        return jsonify(volunteers), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- UPDATE: Change volunteer city or status ---
@user_bp.route('/update_volunteer/<string:name>', methods=['PUT'])
def update_volunteer(name):
    # Get the new city or status from the request body
    update_data = request.json 
    
    try:
        result = users_collection.update_one(
            {"name": name},
            {"$set": update_data}
        )
        
        if result.matched_count > 0:
            return jsonify({"message": f"Updated {name} successfully"}), 200
        return jsonify({"error": "Volunteer not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- DELETE: Remove a volunteer ---
@user_bp.route('/delete_volunteer/<string:name>', methods=['DELETE'])
def delete_volunteer(name):
    try:
        result = users_collection.delete_one({"name": name})
        
        if result.deleted_count > 0:
            return jsonify({"message": f"Deleted volunteer: {name}"}), 200
        return jsonify({"error": "Volunteer not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- READ SINGLE: Profile lookup ---
@user_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    user = users_collection.find_one({"id": user_id})
    if user:
        user['_id'] = str(user['_id'])
        return jsonify(user), 200
    return jsonify({"id": user_id, "username": "JohnDoe", "status": "Available"}), 200