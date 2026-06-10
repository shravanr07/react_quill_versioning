# tools/rich-text-diff/backend/test_app.py
import pytest
from app import app, html_to_lines, compute_diff


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


# --- html_to_lines ---

def test_html_to_lines_strips_tags():
    html = "<p>Hello world</p>"
    assert html_to_lines(html) == ["Hello world"]


def test_html_to_lines_multiple_paragraphs():
    html = "<p>Line one</p><p>Line two</p>"
    result = html_to_lines(html)
    assert "Line one" in result
    assert "Line two" in result


def test_html_to_lines_empty_string():
    assert html_to_lines("") == []


def test_html_to_lines_ignores_blank_lines():
    html = "<p>  </p><p>Real content</p>"
    result = html_to_lines(html)
    assert result == ["Real content"]


# --- compute_diff ---

def test_compute_diff_equal_lines():
    lines = ["hello", "world"]
    left, right = compute_diff(lines, lines)
    assert all(item["tag"] == "unchanged" for item in left)
    assert all(item["tag"] == "unchanged" for item in right)


def test_compute_diff_added_line():
    original = ["hello"]
    modified = ["hello", "world"]
    left, right = compute_diff(original, modified)
    right_texts = [r["text"] for r in right]
    right_tags = [r["tag"] for r in right]
    assert "world" in right_texts
    assert "added" in right_tags


def test_compute_diff_removed_line():
    original = ["hello", "world"]
    modified = ["hello"]
    left, right = compute_diff(original, modified)
    left_tags = [l["tag"] for l in left]
    assert "removed" in left_tags


def test_compute_diff_replaced_line():
    original = ["hello"]
    modified = ["goodbye"]
    left, right = compute_diff(original, modified)
    assert left[0]["tag"] == "removed"
    assert right[0]["tag"] == "added"


# --- /diff endpoint ---

def test_diff_endpoint_returns_200(client):
    resp = client.post("/diff", json={
        "original": "<p>Hello</p>",
        "modified": "<p>Hello world</p>"
    })
    assert resp.status_code == 200


def test_diff_endpoint_returns_left_and_right(client):
    resp = client.post("/diff", json={
        "original": "<p>foo</p>",
        "modified": "<p>bar</p>"
    })
    data = resp.get_json()
    assert "left" in data
    assert "right" in data


def test_diff_endpoint_empty_bodies(client):
    resp = client.post("/diff", json={"original": "", "modified": ""})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["left"] == []
    assert data["right"] == []
