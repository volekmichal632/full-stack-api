# app/routes/articles.py
from flask import Blueprint, jsonify, request

from app.extensions.extensions import db
from app.models.article import Article
from flask_jwt_extended import get_jwt_identity, jwt_required


articles_bp = Blueprint("articles", __name__)


@articles_bp.get("/articles")
@jwt_required()
def get_articles():
    articles = db.session.execute(
        db.select(Article).order_by(Article.id.desc())
    ).scalars().all()

    return jsonify({
        "articles": [
            {
                "id": article.id,
                "user_id": article.user_id,
                "title": article.title,
                "body": article.body,
            }
            for article in articles
        ]
    }), 200
@articles_bp.post("/article")
@jwt_required()
def register():
    print('registering')
    title = request.form.get("title", "").strip()
    body = request.form.get("body", "").strip()

    if not title or not body:
        return jsonify({"message": "Body and name is required"}), 400

    

    
    user_id = int(get_jwt_identity())
    article = Article(
        title=title,
        body=body,
        user_id = user_id,
    )

    db.session.add(article)
    db.session.commit()

    return jsonify({"message": "Article created", "article_id": article.id}), 201
