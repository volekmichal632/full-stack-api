import os

from flask import Flask
from flask_cors import CORS
from flask_migrate import Migrate
from datetime import timedelta


from app.extensions.extensions import db, jwt
from app.routes.auth import auth_bp
from app.routes.main import main_bp
from app.routes.user import auth_us
from app.routes.articles import articles_bp
from app.routes.me import profile_bp


def create_app(test_config = None):
    app = Flask(__name__)

    app.config["UPLOAD_FOLDER"] = os.path.join(
        app.instance_path,
        "profile_photos",
    )
    app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5 MB upload limit
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    CORS(
    app,
    resources={
        r"/api/.*": {
            "origins": ["http://localhost:5173"],
            "methods": ["GET", "POST", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
        }
    },
)

    # Session configuration
    app.secret_key = os.getenv("SECRET_KEY")
    app.config.update(
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=False,
    )
    # Inside create_app(), before jwt.init_app(app):
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(minutes=15)
    app.config["JWT_TOKEN_LOCATION"] = ["headers"]

    # Database configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = (
        f"mysql+pymysql://{os.getenv('DB_USER')}:"
        f"{os.getenv('DB_PASSWORD')}@"
        f"{os.getenv('DB_HOST')}:"
        f"{os.getenv('DB_PORT')}/"
        f"{os.getenv('DB_NAME')}"
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # Apply test overrides after defaults, but before extensions read the config.
    if test_config is not None:
        app.config.update(test_config)

    db.init_app(app)
    jwt.init_app(app)
    

    from app.models import Article, Comment, User  # Registers model tables with SQLAlchemy
    Migrate(app, db)

    app.register_blueprint(profile_bp, url_prefix="/api")
    app.register_blueprint(main_bp, url_prefix="/api")
    app.register_blueprint(auth_us, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(articles_bp, url_prefix="/api")



    return app
