import pytest

from app import create_app
from app.extensions.extensions import db
from flask_jwt_extended import create_access_token
from app.models.article import Article
from app.models.user import User


@pytest.fixture
def client():
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "test-session-secret",
        "JWT_SECRET_KEY": "test-jwt-secret",
        "SQLALCHEMY_DATABASE_URI": "sqlite://",
    })

    with app.app_context():
        db.create_all()

        with app.test_client() as client:
            yield client

        db.session.remove()
        db.drop_all()


def test_articles_requires_auth(client):
    response = client.get("/api/articles")

    assert response.status_code == 401

def test_articles_returns_200_with_valid_token(client):
    with client.application.app_context():
        token = create_access_token(identity="1")

    response = client.get(
        "/api/articles",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.get_json() == {"articles": []}

def test_articles_returns_saved_article(client):
    with client.application.app_context():
        user = User(
            username="Test User",
            email="test@example.com",
            password_hash="test-only",
        )
        db.session.add(user)
        db.session.flush()

        article = Article(
            user_id=user.id,
            title="Test article",
            body="Test article body",
        )
        db.session.add(article)
        db.session.commit()

        token = create_access_token(identity=str(user.id))
        expected_article_id = article.id
        expected_user_id = user.id

    response = client.get(
        "/api/articles",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.get_json()["articles"] == [
        {
            "id": expected_article_id,
            "user_id": expected_user_id,
            "title": "Test article",
            "body": "Test article body",
        }
    ]