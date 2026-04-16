from flask import Blueprint, jsonify, request
from models import db, Booking

# Define the Blueprint
bookings_bp = Blueprint('bookings', __name__)

# ------------------ GET ALL BOOKINGS ------------------
@bookings_bp.route('/', methods=['GET'])
def get_all_bookings():
    """
    Fetch all bookings for the Dashboard or Calendar. 
    Supports optional filtering by payment method (e.g., /api/bookings/?method=UPI).
    """
    method = request.args.get('method')

    if method:
        bookings = Booking.query.filter_by(method=method).all()
    else:
        bookings = Booking.query.all()

    return jsonify([
        {
            "id": b.id,
            "customer": b.customer_name, 
            "event": b.event_type,      
            "date": b.date,              
            "total_paid": b.amount,      
            "method": b.method,
            "food_items": b.food_items
        } for b in bookings
    ]), 200


# ------------------ GET SINGLE BOOKING (RECEIPT) ------------------
@bookings_bp.route('/<string:booking_id>', methods=['GET'])
def get_receipt(booking_id):
    """
    Fetch detailed receipt data for specific IDs like 'BK-1775558300092'.
    """
    booking = Booking.query.get_or_404(booking_id)

    return jsonify({
        "id": booking.id,
        "customer": booking.customer_name,
        "event": booking.event_type,
        "date": booking.date,
        "total_paid": booking.amount,
        "method": booking.method,
        "food_items": booking.food_items
    }), 200


# ------------------ CREATE BOOKING ------------------
@bookings_bp.route('/', methods=['POST'])
def create_booking():
    """
    Register a new booking from bookingform.js.
    """
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    booking_id = data.get('id')
    if not booking_id:
        return jsonify({"error": "Booking ID is required"}), 400

    new_booking = Booking(
        id=booking_id,
        customer_name=data.get('customer'),
        event_type=data.get('event'),
        date=data.get('date'),
        amount=data.get('amount', 0.0),
        method=data.get('method', 'UPI'),
        food_items=data.get('food_items', '')
    )

    try:
        db.session.add(new_booking)
        db.session.commit()
        return jsonify({"message": "Booking created successfully", "id": booking_id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to create booking", "details": str(e)}), 400


# ------------------ UPDATE BOOKING ------------------
@bookings_bp.route('/<string:booking_id>', methods=['PUT'])
def update_booking(booking_id):
    """
    Modify existing booking details from the management panel.
    """
    booking = Booking.query.get_or_404(booking_id)
    data = request.json

    booking.customer_name = data.get('customer', booking.customer_name)
    booking.event_type = data.get('event', booking.event_type)
    booking.date = data.get('date', booking.date)
    booking.amount = data.get('amount', booking.amount)
    booking.method = data.get('method', booking.method)
    booking.food_items = data.get('food_items', booking.food_items)

    try:
        db.session.commit()
        return jsonify({"message": f"Booking {booking_id} updated successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Update failed", "details": str(e)}), 400


# ------------------ DELETE BOOKING ------------------
@bookings_bp.route('/<string:booking_id>', methods=['DELETE'])
def delete_booking(booking_id):
    """
    Remove a booking entry.
    """
    booking = Booking.query.get_or_404(booking_id)

    try:
        db.session.delete(booking)
        db.session.commit()
        return jsonify({"message": f"Booking {booking_id} deleted"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Deletion failed", "details": str(e)}), 400


# ------------------ BOOKING ANALYTICS ------------------
@bookings_bp.route('/stats', methods=['GET'])
def booking_stats():
    """
    Financial summary for AnalyticsPage.js.
    """
    total_bookings = Booking.query.count()
    
    # Aggregate total revenue
    total_revenue = db.session.query(db.func.sum(Booking.amount)).scalar() or 0

    # Payment method breakdown
    upi_count = Booking.query.filter_by(method='UPI').count()
    card_count = Booking.query.filter_by(method='Card').count()
    donation_count = Booking.query.filter_by(method='Donation').count()

    return jsonify({
        "total_bookings": total_bookings,
        "total_revenue": round(float(total_revenue), 2),
        "breakdown": {
            "UPI": upi_count,
            "Card": card_count,
            "Donation": donation_count
        }
    }), 200