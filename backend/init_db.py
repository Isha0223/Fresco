from app import create_app
from models import db, User, InventoryItem, MenuItem, FoodListing, FoodLocation, Booking, FeatureControl
from datetime import datetime

app = create_app()

def seed_database():
    with app.app_context():
        # 1. Clear existing database to start fresh
        print("Wiping and recreating database...")
        db.drop_all()
        db.create_all()

        # 2. Add Users (For AuthContext.js & LoginSignupPage.js)
        print("Creating users...")
        
        admin = User(name="Admin Fresco", email="admin@fresco.com", role="Admin", status="Active", verified=True)
        admin.set_password("adminpassword")
        
        ngo = User(name="Helping Hearts NGO", email="ngo@example.com", role="NGO", status="Active", verified=True)
        ngo.set_password("ngopassword")
        
        caterer = User(name="Sunshine Catering", email="caterer@example.com", role="Caterer", status="Active", verified=True)
        caterer.set_password("catpassword")
        
        db.session.add_all([admin, ngo, caterer])


        # 3. Add Inventory Items (For inventory.js)
        print("Adding inventory items...")
        inventory = [
            InventoryItem(item_name="Basmati Rice", stock_level=50, reorder_point=10, category="Grains"),
            InventoryItem(item_name="Whole Milk", stock_level=5, reorder_point=15, category="Dairy"),
            InventoryItem(item_name="Cooking Oil", stock_level=20, reorder_point=5, category="Liquids")
        ]
        db.session.add_all(inventory)

        # 4. Add Menu Items (For menumanagement.js)
        print("Adding menu items...")
        menu = [
            MenuItem(name="Veg Biryani", price=12.50, category="Main Course", is_available=True),
            MenuItem(name="Paneer Tikka", price=8.00, category="Starters", is_available=True),
            MenuItem(name="Gulab Jamun", price=4.00, category="Desserts", is_available=True)
        ]
        db.session.add_all(menu)

        # 5. Add Food Listings (For NGO Dashboard / Surplus management)
        print("Adding food listings...")
        listings = [
            FoodListing(item_name="Vegetable Biryani", quantity="10 KG", expiry_time="4 Hours", status="Approved", ai_flag="Popular 🔥", safety_score=95),
            FoodListing(item_name="Fresh Bread Loaves", quantity="20 Units", expiry_time="2 Hours", status="Pending", ai_flag="Expiring Soon 🚨", safety_score=88)
        ]
        db.session.add_all(listings)

        # 6. Add Map Locations (For LiveMapPage.js)
        print("Adding map locations...")
        locations = [
            FoodLocation(name="Central Pickup Point", lat=18.5204, lng=73.8567, address="Shivaji Nagar, Pune", location_type="Pickup"),
            FoodLocation(name="City NGO Center", lat=18.5167, lng=73.8562, address="Kothrud, Pune", location_type="NGO")
        ]
        db.session.add_all(locations)

        # 7. Add Sample Bookings (For calendar.js & bookingform.js)
        print("Adding sample bookings...")
        bookings = [
            Booking(
                id="BK-20260407-001",
                customer_name="John Smith",
                event_type="Wedding Anniversary",
                date="2026-04-10",
                amount=550.00,
                method="UPI",
                food_items="Veg Biryani x50, Paneer Tikka x50"
            ),
            Booking(
                id="BK-20260407-002",
                customer_name="Helping Hands NGO",
                event_type="Community Lunch",
                date="2026-04-12",
                amount=0.00,
                method="Donation",
                food_items="Biryani (5kg), Raita (2L)"
            )
        ]
        db.session.add_all(bookings)

        # 8. Add System Feature Controls
        print("Initializing feature controls...")
        control = FeatureControl(ai_routing=True, food_scanner=True, auto_assignment=True)
        db.session.add(control)

        # Final Commit
        try:
            db.session.commit()
            print("\nSuccess: fresco.db has been seeded with sample data!")
            print("You can now run 'python app.py' and login as admin@fresco.com")
        except Exception as e:
            db.session.rollback()
            print(f"\nError during seeding: {e}")

if __name__ == "__main__":
    seed_database()