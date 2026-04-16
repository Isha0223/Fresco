from .user import db

class LiveLocation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    entity_name = db.Column(db.String(100)) # Name of NGO or Volunteer
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    is_active = db.Column(db.Boolean, default=True)