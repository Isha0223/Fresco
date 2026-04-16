from flask import Blueprint, jsonify, request
from models.location import Location
from models import db

map_bp = Blueprint('map', __name__)

@map_bp.route('/api/map/locations', methods=['GET'])
def get_all_locations():
    """
    Returns all stored coordinates for map markers.
    Can be filtered by category via query params (e.g., /api/map/locations?category=sensor).
    """
    category = request.args.get('category')
    
    query = Location.query
    if category:
        query = query.filter_by(category=category)
    
    locations = query.all()
    
    # Format for frontend mapping libraries (like Leaflet or Google Maps)
    marker_data = [{
        "id": loc.id,
        "name": loc.name,
        "position": {
            "lat": loc.latitude,
            "lng": loc.longitude
        },
        "category": loc.category
    } for loc in locations]

    return jsonify(marker_data), 200

@map_bp.route('/api/map/locations', methods=['POST'])
def add_location():
    """
    Allows adding a new marker to the map.
    Expects JSON: {"name": "Office", "lat": 40.7, "lng": -74.0, "category": "work"}
    """
    data = request.get_json()

    # Basic validation
    if not all(k in data for k in ("name", "lat", "lng")):
        return jsonify({"error": "Missing required fields (name, lat, lng)"}), 400

    try:
        new_loc = Location(
            name=data['name'],
            latitude=data['lat'],
            longitude=data['lng'],
            category=data.get('category', 'general')
        )
        
        db.session.add(new_loc)
        db.session.commit()

        return jsonify({"message": "Location saved", "id": new_loc.id}), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@map_bp.route('/api/map/locations/<int:loc_id>', methods=['DELETE'])
def delete_location(loc_id):
    """
    Removes a marker from the map/database.
    """
    location = Location.query.get_or_404(loc_id)
    db.session.delete(location)
    db.session.commit()
    return jsonify({"message": "Location deleted"}), 200