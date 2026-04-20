import os

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

os.environ.setdefault("SECRET_KEY", "test-secret-key")

from backend.database import Base
from backend.dependencies import get_db
from backend.main import app

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_task_manager.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def setup_module():
    Base.metadata.create_all(bind=engine)


def teardown_module():
    Base.metadata.drop_all(bind=engine)


def test_register():
    response = client.post(
        "/register",
        json={"username": "alice_test", "password": "password123"},
    )
    assert response.status_code == 201
    assert response.json()["username"] == "alice_test"


def test_login():
    response = client.post(
        "/login",
        json={"username": "alice_test", "password": "password123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_create_task():
    login_response = client.post(
        "/login",
        json={"username": "alice_test", "password": "password123"},
    )
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = client.post("/tasks", json={"title": "First task"}, headers=headers)
    assert response.status_code == 201
    assert response.json()["title"] == "First task"
    assert response.json()["completed"] is False


def test_get_tasks():
    login_response = client.post(
        "/login",
        json={"username": "alice_test", "password": "password123"},
    )
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = client.get("/tasks?skip=0&limit=10", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1
