from flask import Blueprint, request, jsonify

menu_bp = Blueprint('menu', __name__)

@menu_bp.route('/items', methods=['GET'])
def get_menu():
    # Logic: fetch menu items from DB
    return jsonify([{"id": 1, "item": "Pasta", "price": 12.99}])

@menu_bp.route('/add', methods=['POST'])
def add_menu_item():
    data = request.json
    # Logic: add new item to Menu model
    return jsonify({"message": "Item added"}), 201