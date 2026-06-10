import React from "react";
import type { DiffLine, DiffResult } from "./types";

const TAG_STYLES: Record<string, React.CSSProperties> = {
  added: { background: "#d4f7d4", color: "#1a6b1a" },
  removed: { background: "#fde8e8", color: "#8b0000" },
  unchanged: { background: "transparent", color: "#333" },
};

function LineList({ lines }: { lines: DiffLine[] }) {
  let lineNumber = 0;
  return (
    <div style={{ flex: 1, fontFamily: "monospace", fontSize: 14, overflowX: "auto", display: "flex" }}>
      {/* Line number gutter */}
      <div style={{ minWidth: 40, background: "#f5f5f5", borderRight: "1px solid #e0e0e0", textAlign: "right", userSelect: "none" }}>
        {lines.map((line, i) => {
          const num = (line.tag !== "unchanged" || line.text !== "") ? ++lineNumber : null;
          return (
            <div
              key={i}
              style={{
                padding: "2px 8px",
                minHeight: 22,
                color: line.tag === "unchanged" ? "#aaa" : line.tag === "added" ? "#1a6b1a" : "#8b0000",
                fontWeight: line.tag !== "unchanged" ? "bold" : "normal",
                background: line.tag === "added" ? "#d4f7d4" : line.tag === "removed" ? "#fde8e8" : "transparent",
              }}
            >
              {num ?? " "}
            </div>
          );
        })}
      </div>
      {/* Content */}
      <div style={{ flex: 1 }}>
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              padding: "2px 8px",
              minHeight: 22,
              ...TAG_STYLES[line.tag],
            }}
          >
            {line.text || " "}
          </div>
        ))}
      </div>
    </div>
  );
}

interface ChangeDetail {
  lineNumber: number;
  removed: string | null;
  added: string | null;
}

function buildChangeDetails(left: DiffLine[], right: DiffLine[]): ChangeDetail[] {
  const details: ChangeDetail[] = [];
  let leftLineNum = 0;
  let rightLineNum = 0;

  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const l = left[i];
    const r = right[i];

    // count all lines including empty ones — empty lines are real content
    if (l?.tag !== "unchanged" || l?.text !== "") leftLineNum++;
    if (r?.tag !== "unchanged" || r?.text !== "") rightLineNum++;

    const isLeftChanged = l?.tag === "removed";
    const isRightChanged = r?.tag === "added";

    if (isLeftChanged || isRightChanged) {
      details.push({
        lineNumber: isLeftChanged ? leftLineNum : rightLineNum,
        removed: isLeftChanged ? (l.text || "(empty line)") : null,
        added: isRightChanged ? (r.text || "(empty line)") : null,
      });
    }
  }
  return details;
}

export function DiffView({ result }: { result: DiffResult }) {
  const added = result.right.filter((l) => l.tag === "added" && l.text).length;
  const removed = result.left.filter((l) => l.tag === "removed" && l.text).length;
  const changed = added + removed;
  const details = buildChangeDetails(result.left, result.right);

  return (
    <div>
      {/* Summary bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "#f8f8f8",
          border: "1px solid #ddd",
          borderBottom: "none",
          borderRadius: "6px 6px 0 0",
          padding: "10px 16px",
          fontSize: 14,
        }}
      >
        <span style={{ fontWeight: "bold", color: "#333" }}>
          {changed} line{changed !== 1 ? "s" : ""} changed
        </span>
        <span style={{ color: "#1a6b1a", fontWeight: 600 }}>+{added} added</span>
        <span style={{ color: "#8b0000", fontWeight: 600 }}>−{removed} removed</span>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 8, marginTop: 12 }}>
        <div style={{ flex: 1, fontWeight: "bold", textAlign: "center" }}>Original</div>
        <div style={{ flex: 1, fontWeight: "bold", textAlign: "center" }}>Modified</div>
      </div>
      <div
        style={{
          display: "flex",
          gap: 2,
          border: "1px solid #ddd",
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <LineList lines={result.left} />
        <div style={{ width: 2, background: "#ddd" }} />
        <LineList lines={result.right} />
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 12 }}>
        <span style={{ color: "#1a6b1a" }}>■ Added</span>
        <span style={{ color: "#8b0000" }}>■ Removed</span>
        <span style={{ color: "#999" }}>■ Unchanged</span>
      </div>

      {/* Changes Detail */}
      {details.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ fontWeight: "bold", fontSize: 14, marginBottom: 8, color: "#333" }}>
            Changes Detail
          </div>
          <div style={{ border: "1px solid #ddd", borderRadius: 6, overflow: "hidden", fontFamily: "monospace", fontSize: 13 }}>
            {details.map((d, i) => (
              <div
                key={i}
                style={{
                  borderBottom: i < details.length - 1 ? "1px solid #eee" : "none",
                  padding: "8px 12px",
                  background: "#fff",
                }}
              >
                <div style={{ color: "#888", fontSize: 12, marginBottom: 4, fontFamily: "sans-serif" }}>
                  Line {d.lineNumber}
                </div>
                {d.removed && (
                  <div style={{ color: "#8b0000", background: "#fde8e8", padding: "2px 8px", borderRadius: 3, marginBottom: d.added ? 4 : 0 }}>
                    − {d.removed}
                  </div>
                )}
                {d.added && (
                  <div style={{ color: "#1a6b1a", background: "#d4f7d4", padding: "2px 8px", borderRadius: 3 }}>
                    + {d.added}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
