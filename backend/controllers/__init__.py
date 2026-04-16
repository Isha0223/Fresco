from .auth_controller import auth_bp
from .user_controller import user_bp
from .food_controller import food_bp
from .admin_controller import admin_bp
from .ngo_controller import ngo_bp
from .caterer_controller import caterer_bp
from .ai_controller import ai_bp
from .dashboard_controller import dashboard_bp
from .map_controller import map_bp
from .public_controller import public_bp

# Optional (only if these files define blueprints)
from .analytics_controller import analytics_bp
from .booking import booking_bp
from .management import management_bp
from .menu import menu_bp
from .notifications import notifications_bp


def register_blueprints(app):
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(user_bp, url_prefix="/api/user")
    app.register_blueprint(food_bp, url_prefix="/api/food")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(ngo_bp, url_prefix="/api/ngo")
    app.register_blueprint(caterer_bp, url_prefix="/api/caterer")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(map_bp, url_prefix="/api/map")
    app.register_blueprint(public_bp, url_prefix="/api/public")

    # Optional modules
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
    app.register_blueprint(booking_bp, url_prefix="/api/booking")
    app.register_blueprint(management_bp, url_prefix="/api/management")
    app.register_blueprint(menu_bp, url_prefix="/api/menu")
    app.register_blueprint(notifications_bp, url_prefix="/api/notifications")