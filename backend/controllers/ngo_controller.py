from flask import Blueprint, request, jsonify

ngo_bp = Blueprint('ngo', __name__)

@ngo_bp.route('/donations', methods=['GET'])
def get_available_donations():
    # Logic: Fetch food marked for donation
    return jsonify([{"id": 5, "item": "Bread", "quantity": "20kg"}])