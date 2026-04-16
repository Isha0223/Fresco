from flask import Blueprint, jsonify, request
from models import db, FoodLocation

# Define the Blueprint
maps_bp = Blueprint('maps', __name__)

# ------------------ GET ALL LOCATIONS ------------------
@maps_bp.route('/', methods=['GET'])
def get_locations():
    """
    Fetch all markers for LiveMapPage.js.
    Returns latitude, longitude, and location details.
    """
    locations = FoodLocation.query.all()
    return jsonify([
        {
            "id": l.id,
            "name": l.name,
            "lat": l.lat,
            "lng": l.lng,
            "address": l.address,
            "type": l.location_type
        } for l in locations
    ]), 200


# ------------------ ADD NEW LOCATION ------------------
@maps_bp.route('/', methods=['POST'])
def add_location():
    """
    Add a new coordinate to the map.
    Expects JSON: { "name": "...", "lat": 18.5, "lng": 73.8, "address": "...", "type": "NGO" }
    """
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400

    new_loc = FoodLocation(
        name=data.get('name'),
        lat=data.get('lat'),
        lng=data.get('lng'),
        address=data.get('address'),
        location_type=data.get('type', 'Pickup')
    )

    try:
        db.session.add(new_loc)
        db.session.commit()
        return jsonify({"message": "Location added to map", "id": new_loc.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to save location", "details": str(e)}), 400


# ------------------ UPDATE LOCATION ------------------
@maps_bp.route('/<int:loc_id>', methods=['PUT'])
def update_location(loc_id):
    """Update coordinates or details of an existing marker."""
    loc = FoodLocation.query.get_or_404(loc_id)
    data = request.json

    loc.name = data.get('name', loc.name)
    loc.lat = data.get('lat', loc.lat)
    loc.lng = data.get('lng', loc.lng)
    loc.address = data.get('address', loc.address)
    loc.location_type = data.get('type', loc.location_type)

    db.session.commit()
    return jsonify({"message": "Location updated successfully"}), 200


# ------------------ DELETE LOCATION ------------------
@maps_bp.route('/<int:loc_id>', methods=['DELETE'])
def delete_location(loc_id):
    """Remove a marker from the map."""
    loc = FoodLocation.query.get_or_404(loc_id)
    
    db.session.delete(loc)
    db.session.commit()
    return jsonify({"message": "Location deleted"}), 200