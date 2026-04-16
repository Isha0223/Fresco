from datetime import datetime
from . import db  # Importing the shared db instance from your models/__init__.py

class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True)
    
    # ------------------ RELATIONSHIPS ------------------
    # This is your recipient_id. We link it to 'users.id' 
    # (Matches __tablename__ in User model)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # ------------------ NOTIFICATION CONTENT ------------------
    message = db.Column(db.String(255), nullable=False)
    
    # Category allows you to filter in React (e.g., 'Alert', 'Order Update', 'System')
    category = db.Column(db.String(50), default='general')
    
    # ------------------ STATUS & TIMING ------------------
    is_read = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # ------------------ BACKREF SETUP ------------------
    # Using lazy='dynamic' is best for notifications so you can filter 
    # unread messages easily: user.notifications.filter_by(is_read=False)
    recipient = db.relationship('User', backref=db.backref('notifications', lazy='dynamic'))

    def __repr__(self):
        # Truncating message for cleaner logs
        status = "Read" if self.is_read else "Unread"
        return f"<Notification to User {self.user_id}: {self.message[:20]}... [{status}]>"