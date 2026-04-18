from flask import Blueprint, request, jsonify
from models import db, Donation
from services.authenticity_service import authenticity_service
from datetime import datetime

authenticity_bp = Blueprint('authenticity', __name__)

# ===== VERIFY SINGLE DONATION FOR AUTHENTICITY =====
@authenticity_bp.route('/verify-donation/<int:donation_id>', methods=['POST'])
def verify_donation_authenticity(donation_id):
    """
    Run AI verification on a specific food donation.
    Returns authenticity status and detailed report.
    
    Used when: Admin/Caterer submits food for donation
    """
    
    donation = Donation.query.get_or_404(donation_id)
    
    # Prepare donation data for AI analysis
    donation_data = {
        'item_name': donation.item_name,
        'quantity': donation.quantity,
        'description': request.json.get('description', ''),
        'storage_conditions': request.json.get('storage_conditions', ''),
        'expiry_time': request.json.get('expiry_time', '')
    }
    
    # Run AI authenticity analysis
    verification_result = authenticity_service.analyze_donation(
        donation_data, 
        donor_history_score=donation.donor_history_score
    )
    
    # Update donation with verification results
    donation.authenticity_status = verification_result['authenticity_status']
    donation.authenticity_score = verification_result['authenticity_score']
    donation.ai_verification_report = verification_result['ai_verification_report']
    donation.verification_timestamp = datetime.utcnow()
    
    # Update donor's reliability score based on verification
    donation.donor_history_score = authenticity_service.update_donor_reliability(
        donation.donor_id,
        verification_result['authenticity_status'],
        donation.donor_history_score
    )
    
    db.session.commit()
    
    return jsonify({
        "donation_id": donation.id,
        "item_name": donation.item_name,
        "authenticity_status": verification_result['authenticity_status'],
        "authenticity_score": verification_result['authenticity_score'],
        "confidence": verification_result['confidence'],
        "recommendation": verification_result['recommendation'],
        "ai_report": verification_result['ai_verification_report'],
        "risk_factors": verification_result['risk_factors'],
        "positive_factors": verification_result['positive_factors'],
        "donor_reliability_score": round(donation.donor_history_score, 2)
    }), 200


# ===== GET AUTHENTICITY STATUS FOR NGO =====
@authenticity_bp.route('/donation/<int:donation_id>/authenticity', methods=['GET'])
def get_donation_authenticity(donation_id):
    """
    Get authenticity verification details for a donation.
    NGOs use this to know if food is real or fake.
    
    Returns: Status, score, report, and recommendation
    """
    
    donation = Donation.query.get_or_404(donation_id)
    
    return jsonify({
        "donation_id": donation.id,
        "item_name": donation.item_name,
        "authenticity_status": donation.authenticity_status,
        "authenticity_score": donation.authenticity_score,
        "ai_report": donation.ai_verification_report,
        "verification_timestamp": donation.verification_timestamp.isoformat() if donation.verification_timestamp else None,
        "risk_level": "HIGH" if donation.authenticity_status == "Fake" else 
                     "MEDIUM" if donation.authenticity_status == "Suspicious" else "LOW"
    }), 200


# ===== BULK VERIFY DONATIONS =====
@authenticity_bp.route('/bulk-verify', methods=['POST'])
def bulk_verify_donations():
    """
    Verify multiple donations at once.
    Useful for batch processing when caterer adds multiple items.
    """
    
    data = request.json
    donation_ids = data.get('donation_ids', [])
    
    if not donation_ids:
        return jsonify({"error": "No donation IDs provided"}), 400
    
    donations = Donation.query.filter(Donation.id.in_(donation_ids)).all()
    
    if not donations:
        return jsonify({"error": "No donations found"}), 404
    
    results = []
    
    for donation in donations:
        donation_data = {
            'item_name': donation.item_name,
            'quantity': donation.quantity,
            'description': '',
            'storage_conditions': '',
            'expiry_time': ''
        }
        
        verification = authenticity_service.analyze_donation(
            donation_data,
            donor_history_score=donation.donor_history_score
        )
        
        donation.authenticity_status = verification['authenticity_status']
        donation.authenticity_score = verification['authenticity_score']
        donation.ai_verification_report = verification['ai_verification_report']
        donation.verification_timestamp = datetime.utcnow()
        
        donation.donor_history_score = authenticity_service.update_donor_reliability(
            donation.donor_id,
            verification['authenticity_status'],
            donation.donor_history_score
        )
        
        results.append({
            "donation_id": donation.id,
            "item_name": donation.item_name,
            "authenticity_status": verification['authenticity_status'],
            "authenticity_score": verification['authenticity_score']
        })
    
    db.session.commit()
    
    return jsonify({
        "total_verified": len(results),
        "results": results
    }), 200


# ===== GET ALL DONATIONS WITH AUTHENTICITY STATUS FOR NGO =====
@authenticity_bp.route('/ngo/available-donations', methods=['GET'])
def get_verified_donations_for_ngo():
    """
    Get all verified donations available for NGO to claim.
    Includes authenticity information so NGO knows which are real vs fake.
    """
    
    filter_by_status = request.args.get('status')  # Verified, Suspicious, Fake
    
    query = Donation.query.filter_by(status='available')
    
    if filter_by_status:
        query = query.filter_by(authenticity_status=filter_by_status)
    
    donations = query.all()
    
    result = []
    for donation in donations:
        result.append({
            "id": donation.id,
            "item_name": donation.item_name,
            "quantity": donation.quantity,
            "authenticity_status": donation.authenticity_status,
            "authenticity_score": donation.authenticity_score,
            "confidence": "High" if donation.authenticity_score >= 75 else 
                         "Medium" if donation.authenticity_score >= 60 else "Low",
            "risk_level": "HIGH" if donation.authenticity_status == "Fake" else 
                         "MEDIUM" if donation.authenticity_status == "Suspicious" else "LOW",
            "donor_reliability": round(donation.donor_history_score, 1),
            "timestamp": donation.timestamp.isoformat() if donation.timestamp else None,
            "recommendation": "Accept" if donation.authenticity_status == "Verified" and donation.authenticity_score >= 75 else
                            "Inspect" if donation.authenticity_status == "Verified" else
                            "Caution" if donation.authenticity_status == "Suspicious" else "Reject"
        })
    
    return jsonify({
        "total_available": len(result),
        "donations": result
    }), 200


# ===== GET DONOR RELIABILITY HISTORY =====
@authenticity_bp.route('/donor/<int:donor_id>/reliability', methods=['GET'])
def get_donor_reliability(donor_id):
    """
    Get reliability history of a donor (admin/caterer) based on past donations.
    NGO can use this to decide whether to trust donations from this donor.
    """
    
    donations = Donation.query.filter_by(donor_id=donor_id).all()
    
    if not donations:
        return jsonify({
            "donor_id": donor_id,
            "total_donations": 0,
            "reliability_score": 50.0,
            "message": "No history"
        }), 200
    
    # Calculate statistics
    verified_count = len([d for d in donations if d.authenticity_status == "Verified"])
    suspicious_count = len([d for d in donations if d.authenticity_status == "Suspicious"])
    fake_count = len([d for d in donations if d.authenticity_status == "Fake"])
    
    if donations:
        avg_reliability = sum(d.donor_history_score for d in donations) / len(donations)
    else:
        avg_reliability = 50.0
    
    return jsonify({
        "donor_id": donor_id,
        "total_donations": len(donations),
        "verified_donations": verified_count,
        "suspicious_donations": suspicious_count,
        "fake_donations": fake_count,
        "reliability_score": round(avg_reliability, 2),
        "trust_rating": "Highly Trusted" if avg_reliability >= 80 else
                       "Trusted" if avg_reliability >= 70 else
                       "Moderate" if avg_reliability >= 50 else "Low Trust"
    }), 200


# ===== ADMIN ENDPOINT: VIEW FRAUD DETECTED DONATIONS =====
@authenticity_bp.route('/admin/fraud-detection', methods=['GET'])
def get_fraud_detected_donations():
    """
    Admin dashboard endpoint to see donations flagged as Fake or Suspicious.
    Helps admin monitor and prevent fraud in the system.
    """
    
    fraud_donations = Donation.query.filter(
        Donation.authenticity_status.in_(['Fake', 'Suspicious'])
    ).order_by(Donation.verification_timestamp.desc()).all()
    
    result = []
    for donation in fraud_donations:
        result.append({
            "id": donation.id,
            "item_name": donation.item_name,
            "quantity": donation.quantity,
            "donor_id": donation.donor_id,
            "status": donation.authenticity_status,
            "score": donation.authenticity_score,
            "detected_at": donation.verification_timestamp.isoformat() if donation.verification_timestamp else None,
            "risk_level": "CRITICAL" if donation.authenticity_score < 30 else "HIGH"
        })
    
    return jsonify({
        "total_fraud_detected": len(result),
        "donations": result
    }), 200
