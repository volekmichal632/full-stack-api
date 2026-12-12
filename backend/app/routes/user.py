from flask import Blueprint, jsonify
from app.extensions.extensions import db
from app.models.user import User

auth_us = Blueprint("user", __name__)

@auth_us.get("/user/<int:user_id>")
def get_user(user_id):
    user = db.session.get(User, user_id)

    if user is None:
        return jsonify({"message": "User not found"}), 404

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
    }), 200