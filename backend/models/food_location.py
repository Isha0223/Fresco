from . import db

class FoodLocation(db.Model):
    __tablename__ = 'food_locations'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    address = db.Column(db.String(255))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)

    # Optional relationship with FoodListing
    food_listing_id = db.Column(db.Integer, db.ForeignKey('food_listings.id'))

    def __repr__(self):
        return f"<FoodLocation {self.name}>"