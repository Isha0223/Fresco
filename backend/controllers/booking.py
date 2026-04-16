from flask import Blueprint, request, jsonify

booking_bp = Blueprint('booking', __name__)

@booking_bp.route('/available-slots', methods=['GET'])
def get_slots():
    # Logic to fetch available dates from DB
    return jsonify(["2026-04-12", "2026-04-15", "2026-04-16"])

@booking_bp.route('/submit', methods=['POST'])
def create_booking():
    data = request.json
    # Logic: save data to your Booking model
    return jsonify({"message": "Booking successful!", "data": data}), 201