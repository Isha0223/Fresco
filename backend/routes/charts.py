from flask import Blueprint, jsonify

charts_bp = Blueprint('charts', __name__)

@charts_bp.route('/api/data/revenue', methods=['GET'])
def get_revenue_data():
    # Data for revenuechart.js
    return jsonify({"labels": ["Jan", "Feb", "Mar"], "data": [5000, 7000, 4500]})

@charts_bp.route('/api/data/orders', methods=['GET'])
def get_orders_data():
    # Data for orderschart.js
    return jsonify({"labels": ["Mon", "Tue", "Wed"], "data": [12, 19, 8]})