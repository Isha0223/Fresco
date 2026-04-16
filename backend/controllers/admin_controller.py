from flask import Blueprint, jsonify

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/stats', methods=['GET'])
def get_system_stats():
    # Logic: Get total users, total orders, total revenue
    return jsonify({"total_revenue": 5000, "active_users": 120})