from flask import Flask, request, jsonify
from flask_cors import CORS
from bs4 import BeautifulSoup
import difflib

app = Flask(__name__)
CORS(app)


def html_to_lines(html: str) -> list[str]:
    soup = BeautifulSoup(html, "html.parser")
    lines = []
    for tag in soup.find_all(["p", "li", "div", "h1", "h2", "h3"]):
        text = tag.get_text()
        lines.append(text)  # preserve empty lines — blank paragraphs are intentional
    return lines if lines else []


def compute_diff(original_lines: list[str], modified_lines: list[str]) -> tuple[list[dict], list[dict]]:
    matcher = difflib.SequenceMatcher(None, original_lines, modified_lines)
    left: list[dict] = []
    right: list[dict] = []

    for opcode, i1, i2, j1, j2 in matcher.get_opcodes():
        if opcode == "equal":
            for line in original_lines[i1:i2]:
                left.append({"text": line, "tag": "unchanged"})
                right.append({"text": line, "tag": "unchanged"})
        elif opcode == "replace":
            orig_chunk = original_lines[i1:i2]
            mod_chunk = modified_lines[j1:j2]
            max_len = max(len(orig_chunk), len(mod_chunk))
            for k in range(max_len):
                left.append({"text": orig_chunk[k] if k < len(orig_chunk) else "", "tag": "removed"})
                right.append({"text": mod_chunk[k] if k < len(mod_chunk) else "", "tag": "added"})
        elif opcode == "delete":
            for line in original_lines[i1:i2]:
                left.append({"text": line, "tag": "removed"})
                right.append({"text": "", "tag": "unchanged"})
        elif opcode == "insert":
            for line in modified_lines[j1:j2]:
                left.append({"text": "", "tag": "unchanged"})
                right.append({"text": line, "tag": "added"})

    return left, right


@app.route("/diff", methods=["POST"])
def diff():
    try:
        data = request.get_json(force=True) or {}
    except Exception:
        return jsonify({"error": "Invalid JSON body"}), 400

    original_html = data.get("original", "")
    modified_html = data.get("modified", "")

    original_lines = html_to_lines(original_html)
    modified_lines = html_to_lines(modified_html)

    left, right = compute_diff(original_lines, modified_lines)
    return jsonify({"left": left, "right": right})


if __name__ == "__main__":
    import os
    app.run(port=5050, debug=os.getenv("FLASK_DEBUG", "0") == "1")
