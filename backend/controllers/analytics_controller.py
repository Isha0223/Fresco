from flask import Blueprint, jsonify, request
from sqlalchemy import func
from datetime import datetime, timedelta

# Absolute import: 'models' is a folder in the root directory
from models.analytics import AnalyticsData
from models import db

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/summary', methods=['GET'])
def get_analytics_summary():
    try:
        seven_days_ago = datetime.utcnow() - timedelta(days=7)

        results = db.session.query(
            func.date(AnalyticsData.timestamp).label('date'),
            func.count(AnalyticsData.id).label('count')
        ).filter(AnalyticsData.timestamp >= seven_days_ago)\
         .group_by(func.date(AnalyticsData.timestamp))\
         .all()

        chart_data = [{"date": str(r.date), "count": r.count} for r in results]

        return jsonify({
            "status": "success",
            "data": chart_data
        }), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@analytics_bp.route('/log', methods=['POST'])
def log_event():
    data = request.get_json()
    if not data or 'event_type' not in data:
        return jsonify({"error": "Missing event_type"}), 400

    try:
        new_event = AnalyticsData(
            event_type=data.get('event_type'),
            value=data.get('value', 0.0)
        )
        db.session.add(new_event)
        db.session.commit()
        return jsonify({"status": "success", "id": new_event.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@analytics_bp.route('/distribution', methods=['GET'])
def get_event_distribution():
    try:
        distribution = db.session.query(
            AnalyticsData.event_type, 
            func.count(AnalyticsData.id)
        ).group_by(AnalyticsData.event_type).all()

        return jsonify([{"type": d[0], "value": d[1]} for d in distribution]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500