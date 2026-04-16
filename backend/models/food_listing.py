from . import db

class FoodListing(db.Model):
    __tablename__ = 'food_listings'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text)
    quantity = db.Column(db.Integer, nullable=False)
    location = db.Column(db.String(255))

    created_at = db.Column(db.DateTime, server_default=db.func.now())

    def __repr__(self):
        return f"<FoodListing {self.title}>"