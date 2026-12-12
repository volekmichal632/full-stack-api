from app.extensions.extensions import db


class Comment(db.Model):
    __tablename__ = "comments"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False,
    )
    article_id = db.Column(
        db.Integer,
        db.ForeignKey("articles.id"),
        nullable=False,
    )
    body = db.Column(db.Text, nullable=False)

    author = db.relationship("User", back_populates="comments")
    article = db.relationship("Article", back_populates="comments")