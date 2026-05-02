from . import db
from datetime import datetime

class Order(db.Model):
    """
    Model representing a financial transaction linked to a booking.
    Used for revenue tracking and analytics.
    """
    __tablename__ = 'orders'

    id = db.Column(db.Integer, primary_key=True)
    
    # ------------------ RELATIONSHIPS ------------------
    # Ensure this matches the __tablename__ in your Booking model
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'), nullable=False)
    
    # ------------------ ORDER DETAILS ------------------
    total_amount = db.Column(db.Float, nullable=False)  # Essential for revenuechart.js
    
    # Status options: 'pending', 'paid', 'refunded', 'failed'
    order_status = db.Column(db.String(20), default='paid')
    
    # ------------------ METADATA ------------------
    # Using server_default ensures the DB handles the timestamp for time-based charts
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    # ------------------ BACKREFS ------------------
    # Link back to the booking record
    booking = db.relationship('Booking', backref=db.backref('orders', lazy=True))

    def to_dict(self):
        """Helper for JSON responses and Chart.js data formatting"""
        return {
            "id": self.id,
            "booking_id": self.booking_id,
            "total_amount": self.total_amount,
            "order_status": self.order_status,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }

    def __repr__(self):
        return f"<Order ID: {self.id} | Amount: {self.total_amount} | Status: {self.order_status}>"