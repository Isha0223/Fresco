from flask import Blueprint, request, jsonify

caterer_bp = Blueprint('caterer', __name__)

@caterer_bp.route('/orders', methods=['GET'])
def get_caterer_orders():
    # Logic: Fetch orders assigned to a specific caterer
    return jsonify([{"order_id": 101, "status": "preparing"}])