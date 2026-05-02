from flask import Blueprint, jsonify, request
from models.location import LiveLocation
from models import db

map_bp = Blueprint('map', __name__)

@map_bp.route('/api/map/locations', methods=['GET'])
def get_all_locations():
    """
    Returns all stored coordinates for map markers.
    """
    locations = LiveLocation.query.all()
    
    marker_data = [{
        "id": loc.id,
        "name": loc.entity_name,
        "position": {
            "lat": loc.latitude,
            "lng": loc.longitude
        },
        "is_active": loc.is_active
    } for loc in locations]

    return jsonify(marker_data), 200

@map_bp.route('/api/map/locations', methods=['POST'])
def add_location():
    """
    Allows adding a new marker to the map.
    """
    data = request.get_json()

    if not all(k in data for k in ("name", "lat", "lng")):
        return jsonify({"error": "Missing required fields (name, lat, lng)"}), 400

    try:
        new_loc = LiveLocation(
            entity_name=data['name'],
            latitude=data['lat'],
            longitude=data['lng'],
            is_active=data.get('is_active', True)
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
    location = LiveLocation.query.get_or_404(loc_id)
    db.session.delete(location)
    db.session.commit()
    return jsonify({"message": "Location deleted"}), 200