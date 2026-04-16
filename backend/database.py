from pymongo import MongoClient
import sys

# --- Configuration ---
# Keeping the connection string centralized for easy updates later
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "ngo_app"

try:
    # Initialize Client with a 5-second timeout to prevent the app from hanging
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    
    # Access Database
    db = client[DB_NAME]
    
    # Access Collections
    # These are exported and used in your blueprints like user_controller.py
    users_collection = db["users"]
    food_collection = db["food_list"]
    pickups_collection = db["ngo_pickups"]

    # Trigger a connection check to confirm the server is actually up
    client.server_info() 
    print("✅ Connected to MongoDB successfully!")

except Exception as e:
    print(f"❌ Error connecting to MongoDB: {e}")
    # Exit if the database is down, as the Flask app won't function without it
    sys.exit(1)

# --- Verification Logic (Runs only when executing this file directly) ---
if __name__ == "__main__":
    print("\n--- Current Users in 'users' Collection ---")
    # Fetch all documents to see existing volunteers like Ravi or Anjali
    for user in users_collection.find():
        print(user)
    print("-------------------------------------------")

    print("\nSearching for volunteer 'Ravi'...")
    specific_user = users_collection.find_one({"name": "Ravi"})
    
    if specific_user:
        print("🔍 Found Record:", specific_user)
    else:
        # If not found, it verifies you can safely add him via your controller
        print("⚠️ User 'Ravi' not found in the collection.")
    print("-------------------------------------------\n")

# To use these in your routes, simply add: 
# from database import users_collection, food_collection