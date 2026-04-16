from flask_sqlalchemy import SQLAlchemy

# Initialize DB
db = SQLAlchemy()

# Import ALL models so Flask registers them
from .user import User
from .menu import MenuItem
from .booking import Booking
from .order import Order
from .notification import Notification
from .inventory import InventoryItem
from .food_listing import FoodListing
from .food_location import FoodLocation   # ✅ FIX ADDED

# Optional
# from .donation import Donation
# from .location import LiveLocation