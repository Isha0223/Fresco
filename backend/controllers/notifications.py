from flask import Blueprint, jsonify

notifications_bp = Blueprint('notifications', __name__)

@notifications_bp.route('/unread', methods=['GET'])
def get_notifications():
    # Logic: query DB for unread alerts
    return jsonify([{"id": 101, "text": "New booking received!"}])