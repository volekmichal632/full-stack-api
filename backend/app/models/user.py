from app.extensions.extensions import db


class User(db.Model):

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    username = db.Column(
        db.String(100),
        nullable=False
    )

    email = db.Column(
        db.String(255),
        nullable=False,
        unique=True
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.current_timestamp()

    )
    photo_filename = db.Column(db.String(255), 
                               nullable=True)

    token_version = db.Column(
    db.Integer,
    nullable=False,
    server_default="0",
)
    articles = db.relationship("Article", back_populates="author")
    comments = db.relationship("Comment", back_populates="author")
