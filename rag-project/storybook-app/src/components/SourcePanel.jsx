import React from "react";

/**
 * SourcePanel
 * Right-hand rail showing the source document. `chunks` is the full ordered
 * list of clause chunks; `activeChunkId` scrolls/highlights the one being cited.
 */
export default function SourcePanel({ docTitle, chunks, activeChunkId, onClose }) {
  return (
    <div
      style={{
        width: 340,
        height: "100%",
        background: "var(--color-paper-raised)",
        borderLeft: "1px solid var(--color-border)",
        boxShadow: "var(--shadow-panel)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--font-ui)",
      }}
    >
      <div
        style={{
          padding: "var(--space-4)",
          borderBottom: "1px solid var(--color-border)",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "var(--space-2)",
        }}
      >
        <div>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-ink-soft)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Source document
          </div>
          <div style={{ fontSize: "var(--text-sm)", fontWeight: 600, marginTop: 2 }}>{docTitle}</div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close source panel"
            style={{
              border: "none",
              background: "transparent",
              fontSize: 16,
              cursor: "pointer",
              color: "var(--color-ink-soft)",
              lineHeight: 1,
              padding: 4,
            }}
          >
            ✕
          </button>
        )}
      </div>

      <div style={{ overflowY: "auto", padding: "var(--space-3)", flex: 1 }}>
        {chunks.map((chunk) => {
          const isActive = chunk.id === activeChunkId;
          return (
            <div
              key={chunk.id}
              id={`source-${chunk.id}`}
              style={{
                padding: "var(--space-3)",
                marginBottom: "var(--space-2)",
                borderRadius: "var(--radius-md)",
                background: isActive ? "var(--color-accent-soft)" : "transparent",
                border: isActive ? "1px solid var(--color-accent)" : "1px solid transparent",
                transition: "background 0.2s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--font-mono)",
                  fontSize: "11px",
                  color: isActive ? "var(--color-accent-strong)" : "var(--color-ink-soft)",
                  marginBottom: 4,
                  fontWeight: 600,
                }}
              >
                <span>{chunk.clause_id}</span>
                <span>p.{chunk.page}</span>
              </div>
              <div style={{ fontFamily: "var(--font-body)", fontSize: "var(--text-sm)", lineHeight: 1.5, color: "var(--color-ink)" }}>
                {chunk.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
