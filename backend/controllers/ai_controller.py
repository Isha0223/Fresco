from flask import Blueprint, request, jsonify

ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/chat', methods=['POST'])
def chatbot_response():
    user_message = request.json.get('message')
    # Logic: Integrate with OpenAI/Gemini or a local NLP model
    bot_reply = f"You said: {user_message}. How can I help with your order?"
    return jsonify({"reply": bot_reply})