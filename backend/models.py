from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

# ------------------ USERS (Auth & Roles) ------------------
class User(db.Model):
    __tablename__ = 'user'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(50), default='User') # Admin, NGO, Caterer, Staff
    status = db.Column(db.String(20), default='Active')
    verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships - Allows fetching a user's logs and notifications easily
    notifications = db.relationship('Notification', backref='recipient', lazy=True)
    logs = db.relationship('ActivityLog', backref='actor', lazy=True)


# ------------------ INVENTORY & STOCK ------------------
class InventoryItem(db.Model):
    __tablename__ = 'inventory_item'
    id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(100), nullable=False)
    stock_level = db.Column(db.Integer, default=0)
    reorder_point = db.Column(db.Integer, default=10)
    category = db.Column(db.String(50)) # e.g., Grains, Dairy, Produce
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# ------------------ MENU & PRICING ------------------
class MenuItem(db.Model):
    __tablename__ = 'menu_item'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50)) # Starters, Main Course, Desserts
    is_available = db.Column(db.Boolean, default=True)


# ------------------ FOOD LISTINGS (Donations/Surplus) ------------------
class FoodListing(db.Model):
    __tablename__ = 'food_listing'
    id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.String(50))
    expiry_time = db.Column(db.String(50)) 
    status = db.Column(db.String(20), default='Pending') # Pending, Approved, Rejected
    ai_flag = db.Column(db.String(50)) # e.g., "Expiring Soon 🚨", "Safe ✅"
    safety_score = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


# ------------------ MAP LOCATIONS (LiveMapPage.js) ------------------
class FoodLocation(db.Model):
    __tablename__ = 'food_location'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    lat = db.Column(db.Float, nullable=False)
    lng = db.Column(db.Float, nullable=False)
    address = db.Column(db.String(255))
    location_type = db.Column(db.String(50)) # Pickup, NGO, Restaurant


# ------------------ BOOKINGS (calendar.js) ------------------
class Booking(db.Model):
    __tablename__ = 'booking'
    # String ID to support custom formats like 'BK-1775558300092'
    id = db.Column(db.String(50), primary_key=True)
    customer_name = db.Column(db.String(100))
    event_type = db.Column(db.String(100))
    date = db.Column(db.String(50)) # Stored as string for calendar.js compatibility
    amount = db.Column(db.Float)
    method = db.Column(db.String(20)) # UPI, Card, Cash
    food_items = db.Column(db.Text) # Stringified JSON list of items
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


# ------------------ SYSTEM CONTROL & LOGS ------------------
class FeatureControl(db.Model):
    __tablename__ = 'feature_control'
    id = db.Column(db.Integer, primary_key=True)
    ai_routing = db.Column(db.Boolean, default=True)
    food_scanner = db.Column(db.Boolean, default=True)
    auto_assignment = db.Column(db.Boolean, default=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Notification(db.Model):
    __tablename__ = 'notification'
    id = db.Column(db.Integer, primary_key=True)
    message = db.Column(db.String(255))
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ActivityLog(db.Model):
    __tablename__ = 'activity_log'
    id = db.Column(db.Integer, primary_key=True)
    action = db.Column(db.String(255))
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)