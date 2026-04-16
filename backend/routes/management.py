from flask import Blueprint, jsonify, request
from models import db, InventoryItem, MenuItem, User

management_bp = Blueprint('management', __name__)

# ------------------ INVENTORY MANAGEMENT ------------------
@management_bp.route('/inventory', methods=['GET'])
def get_inventory():
    """Fetch all stock items with health status."""
    items = InventoryItem.query.all()
    return jsonify([{
        "id": i.id,
        "item": i.item_name,
        "stock": i.stock_level,
        "reorder_point": i.reorder_point,
        "category": i.category,
        "status": "Low Stock 🚨" if i.stock_level <= i.reorder_point else "Optimal ✅"
    } for i in items]), 200

@management_bp.route('/inventory/<int:item_id>', methods=['PUT'])
def update_stock(item_id):
    """Update stock levels from the inventory dashboard."""
    item = InventoryItem.query.get_or_404(item_id)
    data = request.json
    
    if 'stock_level' in data:
        item.stock_level = data['stock_level']
        db.session.commit()
        return jsonify({"message": f"Updated {item.item_name} stock to {item.stock_level}"}), 200
    return jsonify({"error": "No stock level provided"}), 400


# ------------------ MENU MANAGEMENT ------------------
@management_bp.route('/menu', methods=['GET', 'POST'])
def handle_menu():
    """Get all menu items or add a new one (menuform.js)."""
    if request.method == 'POST':
        data = request.json
        new_item = MenuItem(
            name=data.get('name'),
            price=data.get('price'),
            category=data.get('category'),
            is_available=True
        )
        db.session.add(new_item)
        db.session.commit()
        return jsonify({"message": "Menu item added successfully"}), 201

    items = MenuItem.query.all()
    return jsonify([{
        "id": m.id,
        "name": m.name,
        "price": m.price,
        "category": m.category,
        "available": m.is_available
    } for m in items]), 200


# ------------------ USER MANAGEMENT (Admin Dashboard) ------------------
@management_bp.route('/users', methods=['GET'])
def get_users():
    """List all registered users for admin review."""
    users = User.query.all()
    return jsonify([{
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role,
        "status": u.status,
        "verified": u.verified
    } for u in users]), 200

@management_bp.route('/users/<int:user_id>/toggle-status', methods=['POST'])
def toggle_user_status(user_id):
    """Block or Unblock a user."""
    user = User.query.get_or_404(user_id)
    user.status = 'Blocked' if user.status == 'Active' else 'Active'
    db.session.commit()
    return jsonify({"message": f"User status changed to {user.status}"}), 200


# ------------------ SYSTEM SETTINGS ------------------
@management_bp.route('/settings', methods=['GET'])
def system_status():
    """Quick check for the management module."""
    return jsonify({
        "inventory_count": InventoryItem.query.count(),
        "menu_size": MenuItem.query.count(),
        "total_users": User.query.count(),
        "system_health": "Active"
    }), 200