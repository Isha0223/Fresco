from flask import Blueprint, request, jsonify

# This name must match exactly what you import in app.py
chatbot_bp = Blueprint('chatbot', __name__)

@chatbot_bp.route('/', methods=['POST'])
def chat():
    """
    Fresco AI Chatbot Endpoint
    Expects JSON: { "message": "user input here" }
    """
    try:
        data = request.get_json()
        
        # Check if data or message exists
        if not data or "message" not in data:
            return jsonify({"error": "No message provided"}), 400
            
        user_message = data.get("message", "").lower().strip()
        
        # ------------------ CHATBOT LOGIC ------------------
        # Dynamic response logic for Fresco
        if "inventory" in user_message or "stock" in user_message:
            response = "📦 I've checked the pantry. You have 5 items reaching their reorder point. Would you like me to generate a report?"
            
        elif "booking" in user_message or "event" in user_message:
            response = "📅 You have 3 bookings scheduled for this week, including a 'Wedding Anniversary' on April 15th."
            
        elif "map" in user_message or "location" in user_message:
            response = "📍 The Live Map shows 2 active donation centers nearby. Check the 'Maps' tab for navigation."
            
        elif "hello" in user_message or "hi" in user_message:
            response = "👋 Hello! I am your Fresco Assistant. I can help you manage inventory, track bookings, or find food donation spots."
            
        elif "help" in user_message:
            response = "I can assist with: \n1. Inventory status \n2. Booking updates \n3. Locating NGOs on the map."
            
        else:
            response = "🤖 I'm still learning! You can ask me about 'inventory', 'bookings', or 'map locations'."

        return jsonify({"reply": response}), 200

    except Exception as e:
        # Catch-all for server-side errors
        return jsonify({"error": "Internal server error", "details": str(e)}), 500