from flask import Blueprint, jsonify, request
from models.location import LiveLocation
from datetime import datetime

public_bp = Blueprint('public', __name__)

@public_bp.route('/api/public/status', methods=['GET'])
def get_system_status():
    """
    A simple health check endpoint to verify the API is running.
    """
    return jsonify({
        "status": "online",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "environment": "production"
    }), 200

@public_bp.route('/api/public/featured-locations', methods=['GET'])
def get_featured_locations():
    """
    Returns a small subset of locations that are marked for public view.
    """
    featured = LiveLocation.query.limit(3).all()
    
    data = [{
        "name": loc.entity_name,
        "is_active": loc.is_active
    } for loc in featured]

    return jsonify(data), 200

@public_bp.route('/api/public/contact', methods=['POST'])
def handle_contact_form():
    """
    Handles submissions from a 'Contact Us' footer or page.
    """
    data = request.get_json()
    
    if not data or 'email' not in data or 'message' not in data:
        return jsonify({"error": "Email and message are required"}), 400

    # Logic: In a real app, you'd send an email here or save to a 'Messages' model
    user_email = data.get('email')
    print(f"Contact form received from: {user_email}")

    return jsonify({
        "status": "success",
        "message": "Thank you for your message. We will get back to you shortly."
    }), 200

@public_bp.route('/api/public/config', methods=['GET'])
def get_site_config():
    """
    Returns public configuration like site name, social links, etc.
    """
    return jsonify({
        "siteName": "GeoAnalytics Pro",
        "supportEmail": "support@example.com",
        "socials": {
            "twitter": "@geoanalytics",
            "github": "geoanalytics-org"
        }
    }), 200