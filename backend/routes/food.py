from flask import Blueprint, jsonify, request
from models import db, FoodListing

food_bp = Blueprint('food', __name__)

# ------------------ GET ALL FOOD LISTINGS ------------------
@food_bp.route('/api/food/listings', methods=['GET'])
def get_food_listings():
    """
    Fetch food listings with flexible filtering.
    Filters: ?status=Approved | ?urgent=true
    """
    status = request.args.get('status')
    urgent = request.args.get('urgent')

    query = FoodListing.query

    if status:
        query = query.filter_by(status=status)

    listings = query.all()

    result = []
    for f in listings:
        # Business logic for urgency based on AI flags or safety scores
        is_urgent = f.ai_flag and ("Expiring" in f.ai_flag or "🚨" in f.ai_flag)

        # If user requested ONLY urgent items, skip others
        if urgent == "true" and not is_urgent:
            continue

        result.append({
            "id": f.id,
            "item": f.item_name,
            "qty": f.quantity,
            "expiry": f.expiry_time,
            "status": f.status,
            "aiFlag": f.ai_flag,
            "safetyScore": f.safety_score,
            "created_at": f.created_at.isoformat() if f.created_at else None
        })

    return jsonify(result), 200


# ------------------ ADD FOOD LISTING ------------------
@food_bp.route('/api/food', methods=['POST'])
def add_food():
    """
    Add a new food listing to the database.
    """
    data = request.json
    if not data or not data.get('item_name'):
        return jsonify({"error": "Item name is required"}), 400

    new_food = FoodListing(
        item_name=data.get('item_name'),
        quantity=data.get('quantity'),
        expiry_time=data.get('expiry_time'),
        status='Pending',
        ai_flag="Pending Analysis ⏳",
        safety_score=data.get('safety_score', 80)
    )

    db.session.add(new_food)
    db.session.commit()

    return jsonify({"message": "Food listing created", "id": new_food.id}), 201


# ------------------ APPROVE / REJECT FOOD ------------------
@food_bp.route('/api/food/status/<int:food_id>', methods=['PATCH'])
def update_status(food_id):
    """
    Single endpoint to update status to Approved or Rejected.
    Expects: {"status": "Approved" | "Rejected"}
    """
    listing = FoodListing.query.get_or_404(food_id)
    data = request.json
    new_status = data.get('status')

    if new_status not in ['Approved', 'Rejected', 'Pending']:
        return jsonify({"error": "Invalid status"}), 400

    listing.status = new_status
    
    # Auto-adjust flags based on status
    if new_status == 'Approved':
        listing.ai_flag = "Safe ✅"
    elif new_status == 'Rejected':
        listing.ai_flag = "Unsafe ❌"

    db.session.commit()
    return jsonify({"message": f"{listing.item_name} updated to {new_status}"}), 200


# ------------------ UPDATE FOOD DETAILS ------------------
@food_bp.route('/api/food/<int:food_id>', methods=['PUT'])
def update_food(food_id):
    """
    Update specific details of a food item.
    """
    listing = FoodListing.query.get_or_404(food_id)
    data = request.json

    listing.item_name = data.get('item_name', listing.item_name)
    listing.quantity = data.get('quantity', listing.quantity)
    listing.expiry_time = data.get('expiry_time', listing.expiry_time)
    listing.safety_score = data.get('safety_score', listing.safety_score)

    db.session.commit()
    return jsonify({"message": "Food details updated successfully"}), 200


# ------------------ DELETE FOOD ------------------
@food_bp.route('/api/food/<int:food_id>', methods=['DELETE'])
def delete_food(food_id):
    """
    Remove a listing permanently.
    """
    listing = FoodListing.query.get_or_404(food_id)
    db.session.delete(listing)
    db.session.commit()
    return jsonify({"message": "Food listing deleted"}), 200


# ------------------ AI ANALYSIS (Logic Trigger) ------------------
@food_bp.route('/api/food/ai-analyze/<int:food_id>', methods=['POST'])
def ai_analyze_food(food_id):
    """
    Simulated AI logic to flag items.
    """
    listing = FoodListing.query.get_or_404(food_id)

    # Example logic: items with low safety score or specific keywords
    if listing.safety_score and listing.safety_score < 60:
        listing.ai_flag = "Unsafe ❌"
    elif "biryani" in listing.item_name.lower():
        listing.ai_flag = "Popular 🔥"
    elif "hours" in str(listing.expiry_time).lower():
        listing.ai_flag = "Expiring Soon 🚨"
    else:
        listing.ai_flag = "Safe ✅"

    db.session.commit()
    return jsonify({"message": "AI analysis complete", "aiFlag": listing.ai_flag}), 200


# ------------------ BULK OPERATIONS ------------------
@food_bp.route('/api/food/bulk-action', methods=['POST'])
def bulk_action():
    """
    Perform bulk status updates.
    Expects: {"ids": [1, 2, 3], "action": "approve" | "delete"}
    """
    data = request.json
    ids = data.get('ids', [])
    action = data.get('action')

    if not ids:
        return jsonify({"error": "No IDs provided"}), 400

    listings = FoodListing.query.filter(FoodListing.id.in_(ids)).all()

    if action == "approve":
        for item in listings:
            item.status = 'Approved'
            item.ai_flag = "Safe ✅"
    elif action == "delete":
        for item in listings:
            db.session.delete(item)
    
    db.session.commit()
    return jsonify({"message": f"Bulk {action} completed for {len(listings)} items"}), 200


# ------------------ DASHBOARD STATS ------------------
@food_bp.route('/api/food/stats', methods=['GET'])
def food_stats():
    """
    Summary statistics for the overview dashboard.
    """
    stats = {
        "total": FoodListing.query.count(),
        "pending": FoodListing.query.filter_by(status='Pending').count(),
        "approved": FoodListing.query.filter_by(status='Approved').count(),
        "rejected": FoodListing.query.filter_by(status='Rejected').count()
    }
    return jsonify(stats), 200