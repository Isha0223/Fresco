from datetime import datetime
from . import db

class Booking(db.Model):
    """
    Model representing a table reservation or a food pickup slot.
    """
    __tablename__ = 'bookings'

    id = db.Column(db.Integer, primary_key=True)
    
    # ------------------ RELATIONSHIPS ------------------
    # user_id: The customer/user who made the reservation
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # ngo_id: The NGO partner involved (optional, e.g., for surplus food pickup)
    ngo_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)

    # ------------------ BOOKING DETAILS ------------------
    title = db.Column(db.String(100), nullable=False) # e.g. "Family Dinner" or "NGO Food Pickup"
    guest_name = db.Column(db.String(100), nullable=False)
    table_number = db.Column(db.Integer, nullable=True)
    
    # ------------------ SCHEDULING ------------------
    # 'booking_date' matches frontend calendar requirements
    booking_date = db.Column(db.DateTime, nullable=False)
    
    # Status options: 'pending', 'confirmed', 'completed', 'cancelled'
    status = db.Column(db.String(20), nullable=False, default='pending')
    
    # Metadata
    # Using server_default=db.func.now() is more robust for migrations
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    # ------------------ BACKREFS ------------------
    # customer: Links to the User who created the booking
    # assigned_ngo: Links to an NGO User (if applicable)
    customer = db.relationship(
        'User', 
        foreign_keys=[user_id], 
        backref=db.backref('bookings', lazy=True)
    )
    
    assigned_ngo = db.relationship(
        'User', 
        foreign_keys=[ngo_id], 
        backref=db.backref('assigned_tasks', lazy=True)
    )

    def to_dict(self):
        """Helper to convert model to JSON-serializable dictionary"""
        return {
            "id": self.id,
            "title": self.title,
            "guest_name": self.guest_name,
            "table_number": self.table_number,
            "booking_date": self.booking_date.isoformat(),
            "status": self.status,
            "user_id": self.user_id,
            "ngo_id": self.ngo_id
        }

    def __repr__(self):
        return f"<Booking {self.title} - {self.status} on {self.booking_date}>"