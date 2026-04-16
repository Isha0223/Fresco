from flask import Blueprint, request, jsonify

food_bp = Blueprint('food', __name__)

@food_bp.route('/items', methods=['GET'])
def get_food_items():
    # Logic: Fetch all food items from DB
    return jsonify([{"id": 1, "name": "Pasta", "price": 10.50}])

@food_bp.route('/add', methods=['POST'])
def add_food():
    data = request.json
    # Logic: Save new food item
    return jsonify({"message": "Food item added"}), 201