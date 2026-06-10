import React, { useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { DiffView } from "./DiffView";
import type { DiffResult } from "./types";

const QUILL_MODULES = {
  toolbar: [
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

export default function App() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [result, setResult] = useState<DiffResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCompare() {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/diff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ original, modified }),
      });
      if (!resp.ok) throw new Error(`Server error: ${resp.status}`);
      const data: DiffResult = await resp.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px", fontFamily: "sans-serif" }}>
      <h1 style={{ marginBottom: 4 }}>Rich Text Diff Tool</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>
        Type in both editors, then click <strong>Compare</strong> to see the diff.
      </p>

      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontWeight: "bold", display: "block", marginBottom: 4 }}>Original</label>
          <ReactQuill
            theme="snow"
            value={original}
            onChange={setOriginal}
            modules={QUILL_MODULES}
            style={{ height: 200, marginBottom: 42 }}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontWeight: "bold", display: "block", marginBottom: 4 }}>Modified</label>
          <ReactQuill
            theme="snow"
            value={modified}
            onChange={setModified}
            modules={QUILL_MODULES}
            style={{ height: 200, marginBottom: 42 }}
          />
        </div>
      </div>

      <button
        onClick={handleCompare}
        disabled={loading}
        style={{
          padding: "10px 28px",
          fontSize: 15,
          background: "#2563eb",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          cursor: loading ? "not-allowed" : "pointer",
          marginBottom: 24,
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "Comparing…" : "Compare"}
      </button>

      {error && (
        <div style={{ background: "#fde8e8", color: "#8b0000", padding: "10px 16px", borderRadius: 6, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {result && <DiffView result={result} />}
    </div>
  );
}
