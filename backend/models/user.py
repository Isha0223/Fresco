from . import db

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    
    # Roles: admin, ngo, user
    role = db.Column(db.String(20), nullable=False, default='user')

    def __repr__(self):
        return f"<User(username='{self.username}', role='{self.role}')>"