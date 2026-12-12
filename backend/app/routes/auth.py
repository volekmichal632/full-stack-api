import os
from uuid import uuid4

from flask import Blueprint, jsonify, request, session, current_app
from werkzeug.security import check_password_hash

from app.extensions.extensions import db
from app.models.user import User
from PIL import Image, UnidentifiedImageError
from werkzeug.security import generate_password_hash
from flask_jwt_extended import (
    create_access_token,
    get_jwt_identity,
    jwt_required,
)

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({"message": "Email and password are required"}), 400

    user = db.session.scalar(
        db.select(User).where(User.email == email.strip().lower())
    )

    # Return the same error for an unknown email and a wrong password.
    if user is None or not check_password_hash(user.password_hash, password):
        return jsonify({"message": "Invalid email or password"}), 401

    # Start a fresh session and store only the user's ID.
    
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={"token_version": user.token_version},
    )
    return jsonify({"access_token": access_token}), 200

@auth_bp.post("/logout")
@jwt_required()
def logout():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if user is not None:
        user.token_version += 1
        db.session.commit()

    return jsonify({"message": "Logged out"}), 200

@auth_bp.post("/register")
def register():
    print('registering')
    username = request.form.get("username", "").strip()
    email = request.form.get("email", "").strip().lower()
    password = request.form.get("password", "")
    picture = request.files.get("picture")

    if not username or not email or not password:
        return jsonify({"message": "Username, email, and password are required"}), 400

    existing_user = db.session.scalar(
        db.select(User).where(User.email == email)
    )
    if existing_user:
        return jsonify({"message": "Email is already registered"}), 409

    photo_filename = None

    if picture and picture.filename:
        try:
            image = Image.open(picture.stream)
            if image.format not in {"JPEG", "PNG"}:
                return jsonify({"message": "Use a JPEG or PNG image"}), 400

            image.verify()
            picture.stream.seek(0)

            image = Image.open(picture.stream).convert("RGB")
            image.thumbnail((512, 512))

            photo_filename = f"{uuid4().hex}.jpg"
            image_path = os.path.join(
                current_app.config["UPLOAD_FOLDER"],
                photo_filename,
            )
            image.save(image_path, format="JPEG", quality=85)
        except (UnidentifiedImageError, OSError):
            return jsonify({"message": "Invalid image file"}), 400

    user = User(
        username=username,
        email=email,
        # This Python build lacks hashlib.scrypt; choose Werkzeug's PBKDF2 method explicitly.
        password_hash=generate_password_hash(password, method="pbkdf2:sha256"),
        photo_filename=photo_filename,
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "Account created", "user_id": user.id}), 201
