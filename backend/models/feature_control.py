from . import db
from datetime import datetime

class FeatureControl(db.Model):
    __tablename__ = 'feature_control'
    id = db.Column(db.Integer, primary_key=True)
    ai_routing = db.Column(db.Boolean, default=True)
    food_scanner = db.Column(db.Boolean, default=True)
    auto_assignment = db.Column(db.Boolean, default=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
