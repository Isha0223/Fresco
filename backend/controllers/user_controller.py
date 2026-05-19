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

    if users_collection is None:
        return jsonify({"message": "MongoDB offline, setup skipped in local mode.", "data": data}), 201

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
        print(f"[WARNING] MongoDB setup_volunteer failed: {e}. Returning offline/mock response.")
        return jsonify({"message": "MongoDB offline, setup skipped in local mode.", "data": data}), 201

# --- READ: Get all volunteers ---
@user_bp.route('/volunteers', methods=['GET'])
def get_all_volunteers():
    """Route to fetch all volunteers for the Dashboard cards."""
    if users_collection is None:
        # Fallback mock volunteers if MongoDB is down so dashboard doesn't break
        mock_volunteers = [
            {"_id": "1", "name": "Ravi", "role": "Volunteer", "city": "Hubli", "status": "Available"},
            {"_id": "2", "name": "Anjali", "role": "Volunteer", "city": "Hubli", "status": "Busy"},
            {"_id": "3", "name": "Vikram", "role": "Volunteer", "city": "Hubli", "status": "Available"},
        ]
        return jsonify(mock_volunteers), 200

    try:
        volunteers = list(users_collection.find({"role": "Volunteer"}))
        for v in volunteers:
            v['_id'] = str(v['_id'])
        return jsonify(volunteers), 200
    except Exception as e:
        print(f"[WARNING] MongoDB get_all_volunteers failed: {e}. Returning mock volunteers.")
        # Fallback mock volunteers if MongoDB is down so dashboard doesn't break
        mock_volunteers = [
            {"_id": "1", "name": "Ravi", "role": "Volunteer", "city": "Hubli", "status": "Available"},
            {"_id": "2", "name": "Anjali", "role": "Volunteer", "city": "Hubli", "status": "Busy"},
            {"_id": "3", "name": "Vikram", "role": "Volunteer", "city": "Hubli", "status": "Available"},
        ]
        return jsonify(mock_volunteers), 200

# --- UPDATE: Change volunteer city or status ---
@user_bp.route('/update_volunteer/<string:name>', methods=['PUT'])
def update_volunteer(name):
    # Get the new city or status from the request body
    update_data = request.json 
    
    if users_collection is None:
        return jsonify({"message": f"MongoDB offline, skipped update for {name} in local mode"}), 200

    try:
        result = users_collection.update_one(
            {"name": name},
            {"$set": update_data}
        )
        
        if result.matched_count > 0:
            return jsonify({"message": f"Updated {name} successfully"}), 200
        return jsonify({"error": "Volunteer not found"}), 404
    except Exception as e:
        print(f"[WARNING] MongoDB update_volunteer failed: {e}. Returning offline/mock response.")
        return jsonify({"message": f"MongoDB offline, skipped update for {name} in local mode"}), 200

# --- DELETE: Remove a volunteer ---
@user_bp.route('/delete_volunteer/<string:name>', methods=['DELETE'])
def delete_volunteer(name):
    if users_collection is None:
        return jsonify({"message": f"MongoDB offline, skipped delete for {name} in local mode"}), 200

    try:
        result = users_collection.delete_one({"name": name})
        
        if result.deleted_count > 0:
            return jsonify({"message": f"Deleted volunteer: {name}"}), 200
        return jsonify({"error": "Volunteer not found"}), 404
    except Exception as e:
        print(f"[WARNING] MongoDB delete_volunteer failed: {e}. Returning offline/mock response.")
        return jsonify({"message": f"MongoDB offline, skipped delete for {name} in local mode"}), 200

# --- READ SINGLE: Profile lookup ---
@user_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    if users_collection is None:
        return jsonify({"id": user_id, "username": "JohnDoe", "status": "Available"}), 200

    try:
        user = users_collection.find_one({"id": user_id})
        if user:
            user['_id'] = str(user['_id'])
            return jsonify(user), 200
        return jsonify({"id": user_id, "username": "JohnDoe", "status": "Available"}), 200
    except Exception as e:
        print(f"[WARNING] MongoDB get_profile failed: {e}. Returning fallback profile.")
        return jsonify({"id": user_id, "username": "JohnDoe", "status": "Available"}), 200