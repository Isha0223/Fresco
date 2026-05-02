import jwt
from flask import Blueprint, jsonify, request
from functools import wraps
from datetime import datetime

# Absolute imports from the project root
from models.user import User
from models.analytics import AnalyticsData
from models.location import LiveLocation
from models import db

# In a production app, pull this from environment variables (os.getenv)
SECRET_KEY = "your_super_secret_key"

dashboard_bp = Blueprint('dashboard', __name__)

def token_required(f):
    """
    Decorator to protect routes. Checks for a valid JWT in the Authorization header.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Check if Authorization header is present (Format: "Bearer <token>")
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"message": "Token is missing!"}), 401

        try:
            # Decode the token using the secret key
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = User.query.filter_by(id=data['user_id']).first()
            
            if not current_user:
                return jsonify({"message": "User not found!"}), 401
                
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Token has expired!"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"message": "Invalid token!"}), 401
        except Exception as e:
            return jsonify({"message": f"Token error: {str(e)}"}), 401

        # Pass the current_user to the route function
        return f(current_user, *args, **kwargs)

    return decorated

@dashboard_bp.route('/api/dashboard/stats', methods=['GET'])
@token_required
def get_dashboard_stats(current_user):
    """
    Returns aggregated stats for the main dashboard cards.
    """
    try:
        # Aggregate data from multiple models
        total_users = User.query.count()
        recent_events = AnalyticsData.query.filter(AnalyticsData.event_type == 'login').count()
        total_locations = LiveLocation.query.count()

        return jsonify({
            "status": "success",
            "data": {
                "totalUsers": total_users,
                "activeSessions": recent_events,
                "mappedAssets": total_locations,
                "serverStatus": "online",
                "accessedBy": current_user.username
            }
        }), 200

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@dashboard_bp.route('/api/dashboard/recent-activity', methods=['GET'])
@token_required
def get_recent_activity(current_user):
    """
    Returns a list of the latest system events.
    """
    try:
        # Fetch the 5 most recent records from the Analytics model
        activities = AnalyticsData.query.order_by(AnalyticsData.timestamp.desc()).limit(5).all()
        
        activity_list = [{
            "id": a.id,
            "event": a.event_type,
            "value": a.value,
            "time": a.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        } for a in activities]

        return jsonify(activity_list), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500