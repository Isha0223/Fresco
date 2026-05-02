from . import db
from datetime import datetime

class Donation(db.Model):
    __tablename__ = 'donations'
    
    id = db.Column(db.Integer, primary_key=True)
    donor_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    item_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='available') # available, claimed, delivered
    ngo_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    # AI Authenticity Verification Fields
    authenticity_status = db.Column(db.String(20), default='Pending')  # Pending, Verified, Suspicious, Fake
    authenticity_score = db.Column(db.Float, default=0.0)  # 0-100, higher is more genuine
    ai_verification_report = db.Column(db.Text, default='')  # Detailed report from AI
    verification_timestamp = db.Column(db.DateTime, nullable=True)  # When AI verified
    donation_image = db.Column(db.String(255), nullable=True)  # Image of donated food
    donor_history_score = db.Column(db.Float, default=50.0)  # Historical reliability of donor (0-100)