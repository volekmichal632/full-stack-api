from flask import Blueprint, current_app, jsonify, send_from_directory, url_for
from app.extensions.extensions import db
from app.models.user import User
from flask_jwt_extended import get_jwt_identity, jwt_required


profile_bp = Blueprint("profile", __name__)


@profile_bp.route("/profile")
@jwt_required()
def profile():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)
    if user is None:
        return jsonify({"message": "User not found"}), 404

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "photo_url": (
            url_for("profile.user_photo", user_id=user.id, _external=True)
            if user.photo_filename else None
        ),
    })


@profile_bp.get("/users/<int:user_id>/photo")
def user_photo(user_id):
    # Profile photos are public; the generated filename comes from the user's DB row.
    user = db.session.get(User, user_id)
    if user is None or not user.photo_filename:
        return jsonify({"message": "Photo not found"}), 404

    return send_from_directory(
        current_app.config["UPLOAD_FOLDER"],
        user.photo_filename,
        mimetype="image/jpeg",
    )
