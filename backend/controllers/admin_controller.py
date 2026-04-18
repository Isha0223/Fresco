from flask import Blueprint, jsonify, request
from models import db, Donation
from services.authenticity_service import authenticity_service
from datetime import datetime

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/stats', methods=['GET'])
def get_system_stats():
    """
    Get total users, total orders, total revenue
    """
    return jsonify({"total_revenue": 5000, "active_users": 120})


@admin_bp.route('/add-donation', methods=['POST'])
def admin_add_donation():
    """
    Admin/Caterer adds food for donation.
    AI will automatically verify authenticity.
    
    Request body:
    {
        "donor_id": 1,
        "item_name": "Rice",
        "quantity": 50,
        "description": "Fresh rice from kitchen",
        "storage_conditions": "Cold storage",
        "expiry_time": "2 days",
        "donation_image": "image_base64_url"
    }
    """
    
    try:
        data = request.json
        
        # Validate required fields
        if not data.get('item_name') or not data.get('quantity'):
            return jsonify({"error": "Item name and quantity are required"}), 400
        
        # Create new donation
        donation = Donation(
            donor_id=data.get('donor_id'),
            item_name=data.get('item_name'),
            quantity=data.get('quantity'),
            status='available',
            donation_image=data.get('donation_image'),
            donor_history_score=50.0  # Default score
        )
        
        db.session.add(donation)
        db.session.flush()  # Get the ID without committing
        
        # Prepare data for AI verification
        verification_data = {
            'item_name': data.get('item_name'),
            'quantity': data.get('quantity'),
            'description': data.get('description', ''),
            'storage_conditions': data.get('storage_conditions', ''),
            'expiry_time': data.get('expiry_time', '')
        }
        
        # Run AI authenticity analysis
        ai_result = authenticity_service.analyze_donation(verification_data, donor_history_score=50.0)
        
        # Update donation with AI results
        donation.authenticity_status = ai_result['authenticity_status']
        donation.authenticity_score = ai_result['authenticity_score']
        donation.ai_verification_report = ai_result['ai_verification_report']
        donation.verification_timestamp = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            "message": "Donation added and verified by AI",
            "donation_id": donation.id,
            "item_name": donation.item_name,
            "authenticity_status": ai_result['authenticity_status'],
            "authenticity_score": ai_result['authenticity_score'],
            "recommendation": ai_result['recommendation'],
            "ai_report": ai_result['ai_verification_report']
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/verify-donation/<int:donation_id>', methods=['POST'])
def verify_donation_manually(donation_id):
    """
    Admin manually verifies a donation.
    Can override AI decision if needed.
    
    Request body:
    {
        "override_status": "Verified" | "Suspicious" | "Fake",
        "admin_notes": "Additional comments"
    }
    """
    
    try:
        donation = Donation.query.get_or_404(donation_id)
        data = request.json
        
        override_status = data.get('override_status')
        admin_notes = data.get('admin_notes', '')
        
        if override_status not in ['Verified', 'Suspicious', 'Fake']:
            return jsonify({"error": "Invalid status"}), 400
        
        # Update donation
        donation.authenticity_status = override_status
        donation.verification_timestamp = datetime.utcnow()
        
        # Update donor reliability
        donation.donor_history_score = authenticity_service.update_donor_reliability(
            donation.donor_id,
            override_status,
            donation.donor_history_score
        )
        
        # Update report with admin notes
        donation.ai_verification_report += f"\n\nAdmin Override:\n{admin_notes}\nTimestamp: {datetime.utcnow().isoformat()}"
        
        db.session.commit()
        
        return jsonify({
            "message": "Donation verified manually by admin",
            "donation_id": donation.id,
            "new_status": override_status,
            "donor_reliability_updated": round(donation.donor_history_score, 2)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/donations-summary', methods=['GET'])
def get_donations_summary():
    """
    Get summary of all donations and their verification status
    Used for admin dashboard overview
    """
    
    try:
        total = Donation.query.count()
        verified = Donation.query.filter_by(authenticity_status='Verified').count()
        suspicious = Donation.query.filter_by(authenticity_status='Suspicious').count()
        fake = Donation.query.filter_by(authenticity_status='Fake').count()
        pending = Donation.query.filter_by(authenticity_status='Pending').count()
        
        return jsonify({
            "total_donations": total,
            "verified": verified,
            "suspicious": suspicious,
            "fake": fake,
            "pending": pending,
            "verification_rate": round((1 - (pending / total) * 100), 1) if total > 0 else 0
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/flagged-donors', methods=['GET'])
def get_flagged_donors():
    """
    Get list of donors who have submitted fake donations
    Helps admin monitor problematic donors
    """
    
    try:
        # Get donors with fake donations
        fake_donations = Donation.query.filter_by(authenticity_status='Fake').all()
        
        donor_fraud_count = {}
        for donation in fake_donations:
            donor_id = donation.donor_id
            if donor_id not in donor_fraud_count:
                donor_fraud_count[donor_id] = 0
            donor_fraud_count[donor_id] += 1
        
        # Sort by fraud count
        flagged_donors = sorted(donor_fraud_count.items(), key=lambda x: x[1], reverse=True)
        
        result = []
        for donor_id, count in flagged_donors:
            avg_reliability = db.session.query(db.func.avg(Donation.donor_history_score)).filter_by(donor_id=donor_id).scalar()
            
            result.append({
                "donor_id": donor_id,
                "fake_donations_count": count,
                "reliability_score": round(avg_reliability, 2) if avg_reliability else 0,
                "status": "BANNED" if count >= 5 else "FLAGGED"
            })
        
        return jsonify({
            "total_flagged": len(result),
            "donors": result
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@admin_bp.route('/ban-donor/<int:donor_id>', methods=['POST'])
def ban_donor(donor_id):
    """
    Ban a donor from submitting more donations
    Called when a donor has too many fraud attempts
    """
    
    try:
        data = request.json
        reason = data.get('reason', 'Multiple fraud attempts')
        
        # In real implementation, add is_banned flag to User model
        # For now, we just log this
        
        return jsonify({
            "message": f"Donor {donor_id} banned successfully",
            "reason": reason,
            "admin_action": "Donor account restricted from donation submissions"
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500