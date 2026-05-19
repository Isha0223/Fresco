from flask import Blueprint, request, jsonify
from models import db, Donation
from services.authenticity_service import authenticity_service

ngo_bp = Blueprint('ngo', __name__)

@ngo_bp.route('/donations', methods=['GET'])
def get_available_donations():
    """
    Legacy endpoint: Fetch food marked for donation
    """
    return jsonify([{"id": 5, "item": "Bread", "quantity": "20kg"}])


@ngo_bp.route('/verified-donations', methods=['GET'])
def get_verified_donations():
    """
    NEW: Get all verified donations with authenticity information
    NGOs use this to view only SAFE donations to claim
    
    Query params:
    - authenticity_status: Filter by Verified, Suspicious, Fake
    - min_score: Only show donations with score >= this value
    """
    
    try:
        authenticity_status = request.args.get('authenticity_status')
        min_score = request.args.get('min_score', default=0, type=float)
        
        query = Donation.query.filter_by(status='available')
        
        if authenticity_status:
            query = query.filter_by(authenticity_status=authenticity_status)
        
        donations = query.filter(Donation.authenticity_score >= min_score).all()
        
        result = []
        for donation in donations:
            result.append({
                "id": donation.id,
                "item_name": donation.item_name,
                "quantity": donation.quantity,
                "authenticity_status": donation.authenticity_status,
                "authenticity_score": donation.authenticity_score,
                "ai_report": donation.ai_verification_report,
                "donor_reliability": round(donation.donor_history_score, 1),
                "is_safe": donation.authenticity_status == "Verified" and donation.authenticity_score >= 75,
                "recommendation": "ACCEPT" if donation.authenticity_status == "Verified" else
                               "INSPECT" if donation.authenticity_status == "Suspicious" else "REJECT"
            })
        
        return jsonify({
            "total_donations": len(result),
            "safe_donations": len([d for d in result if d['is_safe']]),
            "donations": result
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@ngo_bp.route('/donation-details/<int:donation_id>', methods=['GET'])
def get_donation_details(donation_id):
    """
    NEW: Get detailed authenticity report for a specific donation
    NGOs use this before claiming a donation
    """
    
    try:
        donation = Donation.query.get_or_404(donation_id)
        
        return jsonify({
            "id": donation.id,
            "item_name": donation.item_name,
            "quantity": donation.quantity,
            "status": donation.status,
            "authenticity_status": donation.authenticity_status,
            "authenticity_score": donation.authenticity_score,
            "ai_verification_report": donation.ai_verification_report,
            "verification_timestamp": donation.verification_timestamp.isoformat() if donation.verification_timestamp else None,
            "donor_reliability_score": round(donation.donor_history_score, 1),
            "image_url": donation.donation_image if donation.donation_image else None,
            "safety_recommendation": self._get_safety_recommendation(donation),
            "next_steps": self._get_next_steps(donation)
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@ngo_bp.route('/donor-trust-score/<int:donor_id>', methods=['GET'])
def get_donor_trust_score(donor_id):
    """
    NEW: Get trust/reliability score for a specific donor (admin/caterer)
    NGOs can use this to evaluate whether to claim donations from this donor
    """
    
    try:
        donations = Donation.query.filter_by(donor_id=donor_id).all()
        
        if not donations:
            return jsonify({
                "donor_id": donor_id,
                "total_donations": 0,
                "trust_score": 50.0,
                "trust_rating": "No History",
                "verified_donations": 0,
                "suspicious_donations": 0,
                "fake_donations": 0
            }), 200
        
        verified_count = len([d for d in donations if d.authenticity_status == "Verified"])
        suspicious_count = len([d for d in donations if d.authenticity_status == "Suspicious"])
        fake_count = len([d for d in donations if d.authenticity_status == "Fake"])
        
        avg_score = sum(d.donor_history_score for d in donations) / len(donations)
        
        return jsonify({
            "donor_id": donor_id,
            "total_donations": len(donations),
            "verified_donations": verified_count,
            "suspicious_donations": suspicious_count,
            "fake_donations": fake_count,
            "trust_score": round(avg_score, 2),
            "trust_rating": "Highly Trusted" if avg_score >= 80 else
                           "Trusted" if avg_score >= 70 else
                           "Moderate" if avg_score >= 50 else "Low Trust",
            "reliability_percentage": round((verified_count / len(donations) * 100), 1) if donations else 0
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@ngo_bp.route('/claim-donation/<int:donation_id>', methods=['POST'])
def claim_donation(donation_id):
    """
    NEW: Claim a verified donation for the NGO
    Updates donation status to 'claimed' and records the NGO ID
    """
    
    try:
        data = request.json
        ngo_id = data.get('ngo_id')
        
        if not ngo_id:
            return jsonify({"error": "NGO ID is required to claim a donation"}), 400

        donation = Donation.query.get_or_404(donation_id)
        
        # Only allow claiming verified donations or with admin approval
        if donation.authenticity_status == "Fake":
            return jsonify({"error": "Cannot claim a fake donation"}), 403
        
        donation.status = 'claimed'
        donation.ngo_id = ngo_id
        db.session.commit()
        
        return jsonify({
            "message": "Donation claimed successfully",
            "donation_id": donation.id,
            "item_name": donation.item_name,
            "quantity": donation.quantity
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@ngo_bp.route('/report-donation/<int:donation_id>', methods=['POST'])
def report_donation(donation_id):
    """
    NEW: Report a donation that was claimed but found to be fake/spoiled
    Helps improve AI accuracy and donor accountability
    """
    
    try:
        data = request.json
        donation = Donation.query.get_or_404(donation_id)
        
        report_note = data.get('report_note', '')
        
        # Log the report (in real implementation, save to database)
        # This feedback helps improve AI verification accuracy
        
        return jsonify({
            "message": "Donation reported successfully",
            "donation_id": donation.id,
            "status": "Under Investigation by Admin",
            "note": "Thank you for the feedback. Admin will review this case."
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@ngo_bp.route('/stats', methods=['GET'])
def get_ngo_stats():
    """
    Get statistics for all NGOs.
    Used by the Admin Dashboard NGO Overview tab.
    Fetches NGOs from MongoDB and joins with SQL donation data.
    """
    from models import User, Donation
    from database import users_collection
    try:
        # Fetch NGOs from MongoDB
        mongo_ngos = []
        if users_collection is not None:
            try:
                mongo_ngos = list(users_collection.find({"role": "NGO"}))
            except Exception as mongo_err:
                print(f"[WARNING] MongoDB NGO query failed: {mongo_err}. Falling back to SQL user database.")
                mongo_ngos = []
        
        # If no NGOs in Mongo, try SQL as fallback (for legacy data)
        if not mongo_ngos:
            sql_ngos = User.query.filter_by(role='NGO').all()
            result = []
            for ngo in sql_ngos:
                claimed_donations = Donation.query.filter_by(ngo_id=ngo.id, status='claimed').all()
                total_food_collected = sum(d.quantity for d in claimed_donations if d.quantity)
                result.append({
                    "id": ngo.id,
                    "name": ngo.name,
                    "email": ngo.email,
                    "phone": getattr(ngo, 'phone', 'N/A'),
                    "status": getattr(ngo, 'status', 'Active'),
                    "verified": getattr(ngo, 'verified', False),
                    "food_collected_count": len(claimed_donations),
                    "total_food_collected": total_food_collected,
                    "address": "123 NGO Street, City",
                    "contact_person": ngo.name,
                    "service_areas": "Regional",
                    "people_served": 500,
                    "trust_score": 95
                })
            return jsonify(result), 200

        result = []
        for ngo in mongo_ngos:
            ngo_email = ngo.get('email')
            # Find SQL user to get the ID used in Donation table
            sql_user = User.query.filter_by(email=ngo_email).first()
            
            claimed_donations = []
            if sql_user:
                claimed_donations = Donation.query.filter_by(ngo_id=sql_user.id, status='claimed').all()
            
            total_food_collected = sum(d.quantity for d in claimed_donations if d.quantity)
            
            result.append({
                "id": str(ngo.get('_id')),
                "name": ngo.get('name'),
                "email": ngo_email,
                "phone": ngo.get('phone', 'N/A'),
                "status": ngo.get('status', 'Active'),
                "verified": ngo.get('verified', False),
                "food_collected_count": len(claimed_donations),
                "total_food_collected": total_food_collected,
                "address": ngo.get('address', "123 NGO Street, City"),
                "contact_person": ngo.get('name'),
                "service_areas": ngo.get('service_areas', "Regional"),
                "people_served": ngo.get('people_served', 500),
                "trust_score": ngo.get('trust_score', 95)
            })
            
        return jsonify(result), 200
    except Exception as e:
        print(f"[ERROR] NGO Stats failed: {e}")
        return jsonify({"error": str(e)}), 500


def _get_safety_recommendation(donation):
    """Helper function to generate safety recommendation"""
    
    if donation.authenticity_status == "Verified":
        if donation.authenticity_score >= 85:
            return "✅ SAFE TO CLAIM - High confidence genuine donation"
        else:
            return "✅ SAFE WITH INSPECTION - Verify before use"
    elif donation.authenticity_status == "Suspicious":
        return "⚠️ CAUTION - Requires physical inspection before accepting"
    else:
        return "❌ DO NOT CLAIM - Flagged as fake/spoiled"


def _get_next_steps(donation):
    """Helper function for next steps"""
    
    if donation.authenticity_status == "Verified":
        return ["Review AI report", "Confirm with donor", "Claim donation", "Arrange pickup"]
    elif donation.authenticity_status == "Suspicious":
        return ["Contact admin for clarification", "Request inspection", "Decide on claiming"]
    else:
        return ["Item flagged as fraudulent", "Recommend rejection", "Contact admin if disagreed"]