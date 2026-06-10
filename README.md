# Rich Text Diff Tool

Standalone developer utility — enter rich text in two editors, click Compare, see a side-by-side diff.

## Stack
- **Frontend:** Vite + React + TypeScript + react-quill
- **Backend:** Python Flask + BeautifulSoup4 + difflib

## Run

### 1. Start the backend
```bash
cd tools/rich-text-diff/backend
pip install -r requirements.txt   # first time only
python app.py
```
Backend runs on http://localhost:5050

### 2. Start the frontend (new terminal)
```bash
cd tools/rich-text-diff/frontend
npm install   # first time only
npm run dev
```
Open http://localhost:5173 in your browser.

## Test the backend
```bash
cd tools/rich-text-diff/backend
pytest test_app.py -v
```
