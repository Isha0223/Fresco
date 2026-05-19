import json
import os
import re
import urllib.parse
import urllib.request

from flask import Blueprint, jsonify, request
from models.location import LiveLocation
from models import db

map_bp = Blueprint('map', __name__)

GOOGLE_MAPS_API_KEY = os.environ.get('GOOGLE_MAPS_API_KEY') or os.environ.get('REACT_APP_GOOGLE_MAPS_API_KEY')

PLACE_SEARCH_KEYWORDS = [
    'NGO',
    'Food bank',
    'Charity',
    'Community center',
    'Non profit organization',
    'Shelter'
]

NON_FOOD_PLACE_KEYWORDS = [
    'document', 'receipt', 'invoice', 'paper', 'form', 'ticket', 'note', 'passport'
]

LAT_LNG_PATTERN = re.compile(r'^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$')


def _query_google_api(url):
    try:
        with urllib.request.urlopen(url, timeout=15) as response:
            body = response.read().decode('utf-8')
            return json.loads(body)
    except Exception as exc:
        return { 'error': str(exc) }


def _parse_lat_lng(value):
    match = LAT_LNG_PATTERN.match(value or '')
    if not match:
        return None

    lat = float(match.group(1))
    lng = float(match.group(2))
    if lat < -90 or lat > 90 or lng < -180 or lng > 180:
        return None

    return {'lat': lat, 'lng': lng}


def _estimate_duration_text(distance_km):
    minutes = max(10, round((distance_km / 40) * 60))
    if minutes >= 60:
        hours = minutes // 60
        remaining = minutes % 60
        return f"{hours} hr {remaining} min" if remaining else f"{hours} hr"
    return f"{minutes} min"


def _fallback_route(origin, destination, reason='Google Maps directions unavailable.'):
    origin_coords = _parse_lat_lng(origin)
    destination_coords = _parse_lat_lng(destination)
    if not origin_coords or not destination_coords:
        return None

    distance_km = _haversine_distance_km(
        origin_coords['lat'],
        origin_coords['lng'],
        destination_coords['lat'],
        destination_coords['lng']
    )
    distance_text = f"{distance_km:.1f} km"
    duration_text = _estimate_duration_text(distance_km)

    return {
        'origin': origin,
        'destination': destination,
        'summary': 'Estimated direct route',
        'distance': {'text': distance_text, 'value': int(distance_km * 1000)},
        'duration': {'text': duration_text},
        'steps': [
            {
                'instruction': 'Follow the mapped route toward the NGO destination.',
                'distance': distance_text,
                'duration': duration_text
            }
        ],
        'polyline': None,
        'fallback': True,
        'warning': reason
    }


def _interpolate_route_points(origin, destination, steps=28):
    origin_coords = _parse_lat_lng(origin)
    destination_coords = _parse_lat_lng(destination)
    if not origin_coords or not destination_coords:
        return []

    points = []
    for index in range(steps):
        ratio = index / float(steps - 1)
        points.append({
            'lat': origin_coords['lat'] + (destination_coords['lat'] - origin_coords['lat']) * ratio,
            'lng': origin_coords['lng'] + (destination_coords['lng'] - origin_coords['lng']) * ratio
        })
    return points


def _geocode_address(address):
    if not address:
        return { 'error': 'No address provided.' }

    if not GOOGLE_MAPS_API_KEY:
        return { 'error': 'Google Maps API key is not configured.' }

    encoded = urllib.parse.quote_plus(address)
    url = f'https://maps.googleapis.com/maps/api/geocode/json?address={encoded}&key={GOOGLE_MAPS_API_KEY}'
    data = _query_google_api(url)
    if data.get('status') != 'OK' or not data.get('results'):
        return { 'error': data.get('error_message') or data.get('status') or 'Geocoding failed.' }

    result = data['results'][0]
    location = result['geometry']['location']
    return {
        'lat': location['lat'],
        'lng': location['lng'],
        'formatted_address': result.get('formatted_address')
    }


def _haversine_distance_km(lat1, lng1, lat2, lng2):
    from math import radians, sin, cos, sqrt, atan2
    r = 6371
    dlat = radians(lat2 - lat1)
    dlng = radians(lng2 - lng1)
    a = sin(dlat/2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng/2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))
    return r * c


def _parse_directions_steps(steps):
    clean = []
    for step in steps:
        instruction = re.sub(r'<[^>]+>', '', step.get('html_instructions', ''))
        clean.append({
            'instruction': instruction,
            'distance': step.get('distance', {}).get('text', ''),
            'duration': step.get('duration', {}).get('text', '')
        })
    return clean


# Simple in-memory delivery simulation store (demo only)
SIMULATIONS = {}


def _decode_polyline(encoded):
    if not encoded:
        return []
    points = []
    index = lat = lng = 0
    length = len(encoded)

    while index < length:
        result = 1
        shift = 0
        b = 0
        result = 0
        while True:
            b = ord(encoded[index]) - 63
            index += 1
            result |= (b & 0x1f) << shift
            shift += 5
            if b < 0x20:
                break
        dlat = ~(result >> 1) if (result & 1) else (result >> 1)
        lat += dlat

        result = 0
        shift = 0
        while True:
            b = ord(encoded[index]) - 63
            index += 1
            result |= (b & 0x1f) << shift
            shift += 5
            if b < 0x20:
                break
        dlng = ~(result >> 1) if (result & 1) else (result >> 1)
        lng += dlng

        points.append({'lat': lat / 1e5, 'lng': lng / 1e5})

    return points


@map_bp.route('/google/nearby-ngos', methods=['GET'])
def google_nearby_ngos():
    address = request.args.get('address', '').strip()
    radius = int(request.args.get('radius', 10000))

    if not address:
        return jsonify({'error': 'Address is required.'}), 400

    if not GOOGLE_MAPS_API_KEY:
        return jsonify({
            'origin': address,
            'results': [],
            'radius': radius,
            'fallback': True,
            'warning': 'Google Maps API key not configured.'
        }), 200

    geocode = _geocode_address(address)
    if geocode.get('error'):
        return jsonify({
            'origin': address,
            'results': [],
            'radius': radius,
            'fallback': True,
            'warning': geocode['error']
        }), 200

    location = f"{geocode['lat']},{geocode['lng']}"
    results = []

    # First try nearby search around the pickup location
    for keyword in PLACE_SEARCH_KEYWORDS:
        query = urllib.parse.quote_plus(keyword)
        url = f'https://maps.googleapis.com/maps/api/place/nearbysearch/json?location={location}&radius={radius}&keyword={query}&key={GOOGLE_MAPS_API_KEY}'
        data = _query_google_api(url)
        if data.get('status') == 'OK' and data.get('results'):
            results = data['results']
            break

    # If no results were found, fallback to text search
    if not results:
        query = urllib.parse.quote_plus(f"NGO near {address}")
        url = f'https://maps.googleapis.com/maps/api/place/textsearch/json?query={query}&location={location}&radius={radius}&key={GOOGLE_MAPS_API_KEY}'
        data = _query_google_api(url)
        if data.get('status') == 'OK' and data.get('results'):
            results = data['results']

    final = []
    for place in results[:8]:
        place_loc = place['geometry']['location']
        final.append({
            'place_id': place.get('place_id'),
            'name': place.get('name'),
            'address': place.get('vicinity') or place.get('formatted_address'),
            'lat': place_loc.get('lat'),
            'lng': place_loc.get('lng'),
            'rating': place.get('rating'),
            'types': place.get('types', []),
            'distanceKm': round(_haversine_distance_km(geocode['lat'], geocode['lng'], place_loc['lat'], place_loc['lng']), 1)
        })

    return jsonify({
        'origin': geocode['formatted_address'],
        'results': final,
        'radius': radius
    }), 200


@map_bp.route('/google/nearby-ngos-by-latlng', methods=['GET'])
def google_nearby_ngos_by_latlng():
    lat = request.args.get('lat')
    lng = request.args.get('lng')
    radius = int(request.args.get('radius', 10000))

    if not lat or not lng:
        return jsonify({'error': 'lat and lng are required.'}), 400

    if not GOOGLE_MAPS_API_KEY:
        return jsonify({
            'origin': f"{lat},{lng}",
            'results': [],
            'radius': radius,
            'fallback': True,
            'warning': 'Google Maps API key not configured.'
        }), 200

    location = f"{lat},{lng}"
    results = []

    for keyword in PLACE_SEARCH_KEYWORDS:
        query = urllib.parse.quote_plus(keyword)
        url = f'https://maps.googleapis.com/maps/api/place/nearbysearch/json?location={location}&radius={radius}&keyword={query}&key={GOOGLE_MAPS_API_KEY}'
        data = _query_google_api(url)
        if data.get('status') == 'OK' and data.get('results'):
            results = data['results']
            break

    final = []
    for place in results[:8]:
        place_loc = place['geometry']['location']
        final.append({
            'place_id': place.get('place_id'),
            'name': place.get('name'),
            'address': place.get('vicinity') or place.get('formatted_address'),
            'lat': place_loc.get('lat'),
            'lng': place_loc.get('lng'),
            'rating': place.get('rating'),
            'types': place.get('types', [])
        })

    return jsonify({
        'origin': location,
        'results': final,
        'radius': radius
    }), 200


@map_bp.route('/google/directions', methods=['GET'])
def google_directions():
    origin = request.args.get('origin', '').strip()
    destination = request.args.get('destination', '').strip()

    if not origin or not destination:
        return jsonify({'error': 'Both origin and destination are required.'}), 400

    if not GOOGLE_MAPS_API_KEY:
        fallback = _fallback_route(origin, destination, 'Google Maps API key not configured.')
        if fallback:
            return jsonify(fallback), 200
        return jsonify({'error': 'Google Maps API key not configured.'}), 500

    encoded_origin = urllib.parse.quote_plus(origin)
    encoded_destination = urllib.parse.quote_plus(destination)
    url = f'https://maps.googleapis.com/maps/api/directions/json?origin={encoded_origin}&destination={encoded_destination}&mode=driving&key={GOOGLE_MAPS_API_KEY}'
    data = _query_google_api(url)

    if data.get('status') != 'OK' or not data.get('routes'):
        reason = data.get('error_message') or data.get('status') or data.get('error') or 'Directions lookup failed.'
        fallback = _fallback_route(origin, destination, reason)
        if fallback:
            return jsonify(fallback), 200
        return jsonify({'error': reason}), 400

    route = data['routes'][0]
    leg = route.get('legs', [])[0] if route.get('legs') else {}
    steps = _parse_directions_steps(leg.get('steps', []))

    return jsonify({
        'origin': leg.get('start_address'),
        'destination': leg.get('end_address'),
        'summary': route.get('summary', ''),
        'distance': leg.get('distance', {'text': 'Unknown'}),
        'duration': leg.get('duration', {'text': 'Unknown'}),
        'steps': steps,
        'polyline': route.get('overview_polyline', {}).get('points')
    }), 200


@map_bp.route('/locations', methods=['GET'])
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

@map_bp.route('/locations', methods=['POST'])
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

@map_bp.route('/locations/<int:loc_id>', methods=['DELETE'])
def delete_location(loc_id):
    """
    Removes a marker from the map/database.
    """
    location = LiveLocation.query.get_or_404(loc_id)
    db.session.delete(location)
    db.session.commit()
    return jsonify({"message": "Location deleted"}), 200


@map_bp.route('/google/start-delivery-simulation', methods=['POST'])
def start_delivery_simulation():
    """
    Starts an in-memory delivery simulation along the route between origin and destination.
    Accepts JSON: { origin: 'lat,lng' OR address string, destination: 'lat,lng' OR address string, step_seconds: optional }
    Returns: { sim_id }
    """
    payload = request.get_json() or {}
    origin = payload.get('origin')
    destination = payload.get('destination')
    step_seconds = float(payload.get('step_seconds', 3.0))

    if not origin or not destination:
        return jsonify({'error': 'origin and destination are required'}), 400

    try:
        route = {}
        points = []
        if GOOGLE_MAPS_API_KEY:
            encoded_origin = urllib.parse.quote_plus(origin)
            encoded_destination = urllib.parse.quote_plus(destination)
            url = f'https://maps.googleapis.com/maps/api/directions/json?origin={encoded_origin}&destination={encoded_destination}&mode=driving&key={GOOGLE_MAPS_API_KEY}'
            data = _query_google_api(url)
            if data.get('status') == 'OK' and data.get('routes'):
                route = data['routes'][0]
                poly = route.get('overview_polyline', {}).get('points')
                points = _decode_polyline(poly)

        if not points:
            points = _interpolate_route_points(origin, destination)
        if not points:
            return jsonify({'error': 'No route points available.'}), 400

        import time, uuid
        sim_id = uuid.uuid4().hex
        total_seconds = max(1.0, len(points) * step_seconds)
        leg = route.get('legs', [{}])[0] if route else {}
        fallback = not bool(route)
        SIMULATIONS[sim_id] = {
            'points': points,
            'started_at': time.time(),
            'step_seconds': step_seconds,
            'total_seconds': total_seconds,
            'route_summary': route.get('summary', 'Estimated direct route'),
            'distance': leg.get('distance', {}).get('text'),
            'duration': leg.get('duration', {}).get('text'),
            'fallback': fallback
        }

        return jsonify({'sim_id': sim_id, 'fallback': fallback}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@map_bp.route('/google/delivery-location/<sim_id>', methods=['GET'])
def delivery_location(sim_id):
    """Returns current simulated delivery location for the given simulation id."""
    sim = SIMULATIONS.get(sim_id)
    if not sim:
        return jsonify({'error': 'Simulation not found'}), 404

    import time
    elapsed = time.time() - sim['started_at']
    ratio = min(1.0, elapsed / float(sim.get('total_seconds', 1.0)))
    idx = int(ratio * (len(sim['points']) - 1))
    point = sim['points'][idx]
    remaining = max(0, sim.get('total_seconds', 0) - elapsed)

    return jsonify({
        'lat': point['lat'],
        'lng': point['lng'],
        'index': idx,
        'progress': int(ratio * 100),
        'eta_seconds': int(remaining),
        'route_summary': sim.get('route_summary'),
        'distance': sim.get('distance'),
        'duration': sim.get('duration')
    }), 200
