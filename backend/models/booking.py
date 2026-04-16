from datetime import datetime
from . import db

class Booking(db.Model):
    __tablename__ = 'bookings'

    id = db.Column(db.Integer, primary_key=True)
    
    # ------------------ RELATIONSHIPS ------------------
    # user_id: The customer who made the reservation
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # ngo_id: The NGO partner involved (optional)
    ngo_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)

    # ------------------ BOOKING DETAILS ------------------
    title = db.Column(db.String(100), nullable=False) # e.g. "Family Dinner" or "NGO Food Pickup"
    guest_name = db.Column(db.String(100), nullable=False)
    table_number = db.Column(db.Integer, nullable=True)
    
    # ------------------ SCHEDULING ------------------
    # Use 'booking_date' for calendar.js compatibility
    booking_date = db.Column(db.DateTime, nullable=False)
    
    # Status: pending, confirmed, completed, cancelled
    status = db.Column(db.String(20), nullable=False, default='pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # ------------------ BACKREFS ------------------
    # Allows: user.bookings and ngo.assigned_tasks
    customer = db.relationship('User', foreign_keys=[user_id], backref=db.backref('bookings', lazy=True))
    assigned_ngo = db.relationship('User', foreign_keys=[ngo_id], backref=db.backref('assigned_tasks', lazy=True))

    def __repr__(self):
        return f"<Booking {self.title} - {self.status} on {self.booking_date}>"