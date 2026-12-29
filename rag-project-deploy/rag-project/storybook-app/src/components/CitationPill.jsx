import React from "react";

/**
 * CitationPill
 * Small inline, clickable token that grounds a claim to a specific
 * clause + page. Clicking it should open <SourcePanel> scrolled to that chunk.
 */
export default function CitationPill({ clauseId, page, onClick, active = false }) {
  return (
    <button
      onClick={onClick}
      title={`Open source — page ${page}, clause ${clauseId}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        margin: "0 2px",
        padding: "1px 8px",
        fontFamily: "var(--font-mono)",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.2px",
        color: active ? "var(--color-paper)" : "var(--color-accent-strong)",
        background: active ? "var(--color-accent)" : "var(--color-accent-soft)",
        border: "1px solid var(--color-accent)",
        borderRadius: "var(--radius-pill)",
        cursor: "pointer",
        lineHeight: 1.6,
        verticalAlign: "middle",
        transition: "transform 0.1s ease, background 0.15s ease",
      }}
      onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.96)")}
      onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
    >
      {clauseId}
      <span style={{ opacity: 0.7, fontWeight: 400 }}>· p.{page}</span>
    </button>
  );
}
