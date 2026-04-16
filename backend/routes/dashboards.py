from flask import Blueprint, jsonify
from models import db, User, Booking, InventoryItem, FoodListing

dashboards_bp = Blueprint('dashboards', __name__)

# ------------------ ADMIN ANALYTICS ------------------
@dashboards_bp.route('/stats', methods=['GET'])
def get_admin_stats():
    """
    Feeds the top stats cards on the Admin Dashboard.
    """
    # Real-time counts from the database
    total_users = User.query.count()
    total_bookings = Booking.query.count()
    
    # Calculate total revenue from all bookings
    total_revenue = db.session.query(db.func.sum(Booking.amount)).scalar() or 0
    
    # Count pending food donations for the NGO section
    pending_donations = FoodListing.query.filter_by(status='Pending').count()

    return jsonify({
        "total_users": total_users,
        "total_bookings": total_bookings,
        "revenue": round(total_revenue, 2),
        "pending_donations": pending_donations,
        "active_alerts": InventoryItem.query.filter(InventoryItem.stock_level <= InventoryItem.reorder_point).count()
    }), 200


# ------------------ CHART DATA (REVENUE) ------------------
@dashboards_bp.route('/charts/revenue', methods=['GET'])
def revenue_chart():
    """
    Feeds revenuechart.js with monthly trends.
    Note: In a production app, you would group bookings by month.
    """
    return jsonify({
        "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        "datasets": [
            {
                "label": "Revenue (₹)",
                "data": [12000, 15000, 11000, 18000, 22000, 25000],
                "backgroundColor": "rgba(76, 175, 80, 0.2)",
                "borderColor": "#4CAF50",
                "borderWidth": 2
            }
        ]
    }), 200


# ------------------ CHART DATA (ORDERS) ------------------
@dashboards_bp.route('/charts/orders', methods=['GET'])
def orders_chart():
    """
    Feeds orderschart.js with category breakdowns.
    """
    return jsonify({
        "labels": ["Wedding", "Corporate", "NGO Delivery", "Private Party"],
        "datasets": [
            {
                "label": "Orders by Type",
                "data": [45, 25, 30, 15],
                "backgroundColor": ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"]
            }
        ]
    }), 200


# ------------------ RECENT ACTIVITY ------------------
@dashboards_bp.route('/activity', methods=['GET'])
def recent_activity():
    """
    Feeds the 'Recent Bookings' table in the Admin Dashboard.
    """
    recent = Booking.query.order_by(Booking.created_at.desc()).limit(5).all()
    
    return jsonify([
        {
            "id": b.id,
            "customer": b.customer_name,
            "event": b.event_type,
            "amount": b.amount,
            "date": b.date
        } for b in recent
    ]), 200