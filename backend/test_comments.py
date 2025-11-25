import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app, Base, get_db, Task

# Use a separate test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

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


@pytest.fixture(autouse=True)
def setup_and_teardown_db():
    # Fresh tables for every test run
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def create_task(title="Test Task", description="desc"):
    res = client.post("/tasks", json={"title": title, "description": description})
    assert res.status_code == 201
    return res.json()


def test_create_comment_success():
    task = create_task()
    task_id = task["id"]

    res = client.post(
        f"/tasks/{task_id}/comments",
        json={"content": "First comment", "author": "User"},
    )
    assert res.status_code == 201
    data = res.json()
    assert data["id"] is not None
    assert data["content"] == "First comment"
    assert data["task_id"] == task_id


def test_create_comment_missing_content():
    task = create_task()
    task_id = task["id"]

    res = client.post(
        f"/tasks/{task_id}/comments",
        json={"content": "   "},
    )
    assert res.status_code == 400
    assert res.json()["detail"] == "Content is required"


def test_create_comment_task_not_found():
    res = client.post(
        "/tasks/9999/comments",
        json={"content": "Hello"},
    )
    assert res.status_code == 404
    assert res.json()["detail"] == "Task not found"


def test_list_comments_for_task():
    task = create_task()
    task_id = task["id"]

    client.post(f"/tasks/{task_id}/comments", json={"content": "A"})
    client.post(f"/tasks/{task_id}/comments", json={"content": "B"})

    res = client.get(f"/tasks/{task_id}/comments")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 2
    contents = {c["content"] for c in data}
    assert contents == {"A", "B"}


def test_update_comment():
    task = create_task()
    task_id = task["id"]

    create_res = client.post(
        f"/tasks/{task_id}/comments", json={"content": "Old"}
    )
    comment_id = create_res.json()["id"]

    update_res = client.put(
        f"/tasks/{task_id}/comments/{comment_id}",
        json={"content": "New content", "author": "Updated User"},
    )
    assert update_res.status_code == 200
    data = update_res.json()
    assert data["content"] == "New content"
    assert data["author"] == "Updated User"


def test_delete_comment():
    task = create_task()
    task_id = task["id"]

    create_res = client.post(
        f"/tasks/{task_id}/comments", json={"content": "To delete"}
    )
    comment_id = create_res.json()["id"]

    delete_res = client.delete(f"/tasks/{task_id}/comments/{comment_id}")
    assert delete_res.status_code == 204

    # Verify it is really gone
    list_res = client.get(f"/tasks/{task_id}/comments")
    assert list_res.status_code == 200
    data = list_res.json()
    contents = [c["content"] for c in data]
    assert "To delete" not in contents
