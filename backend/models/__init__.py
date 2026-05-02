from flask_sqlalchemy import SQLAlchemy

# 1. Initialize the SQLAlchemy instance
db = SQLAlchemy()

# 2. Import ALL models here
# This ensures that when Flask-Migrate looks at the 'db' object, 
# it can see every table defined across different files.

try:
    from .user import User
    from .menu import MenuItem
    from .booking import Booking
    from .order import Order
    from .notification import Notification
    from .inventory import InventoryItem
    from .food_listing import FoodListing
    from .food_location import FoodLocation
    from .feature_control import FeatureControl
    from .donation import Donation
    from .analytics import AnalyticsData
    from .location import LiveLocation  # Added as requested
except ImportError as e:
    # This helps catch typos in filenames or missing files during setup
    print(f"⚠️ Model Import Warning: {e}")

# Note: In your individual model files (e.g., user.py), 
# make sure you import 'db' using: from . import db