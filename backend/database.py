from pymongo import MongoClient
import sys

# --- Configuration ---
# Keeping the connection string centralized for easy updates later
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "fresco_db"

try:
    # Initialize Client with a 5-second timeout to prevent the app from hanging
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    
    # Access Database
    db = client[DB_NAME]
    
    # Access Collections
    users_collection = db["users"]
    food_collection = db["food_list"]
    pickups_collection = db["ngo_pickups"]
    ai_scans_collection = db["ai_scans"]
    donations_collection = db["donations"]

    # Trigger a connection check to confirm the server is actually up
    client.server_info() 
    print("Connected to MongoDB successfully!")

except Exception as e:
    print(f"Error connecting to MongoDB: {e}")
    # Continue without MongoDB - app will use SQLite instead
    client = None
    db = None
    users_collection = None
    food_collection = None
    pickups_collection = None
    ai_scans_collection = None
    donations_collection = None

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