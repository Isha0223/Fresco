from . import db

class InventoryItem(db.Model):
    __tablename__ = 'inventory_items'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    quantity = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(50))
    price_per_unit = db.Column(db.Float)

    def __repr__(self):
        return f"<InventoryItem {self.name}>"