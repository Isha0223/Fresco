from .user import db

class FoodItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(50)) # e.g., Veg, Non-Veg
    price = db.Column(db.Float, default=0.0)
    is_available = db.Column(db.Boolean, default=True)