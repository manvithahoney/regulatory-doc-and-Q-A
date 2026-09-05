import React from "react";
import CitationPill from "./CitationPill";

/**
 * ChatBubble
 * Renders one message. `content` may contain inline citation tokens like
 * [[c014]] which get swapped for <CitationPill> — the same pattern the
 * assistant's grounded answers use (see rag/parseCitations.js).
 */
export default function ChatBubble({ role = "assistant", segments, onCitationClick, isStreaming = false }) {
  const isUser = role === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "var(--space-3)",
      }}
    >
      <div
        style={{
          maxWidth: "78%",
          background: isUser ? "var(--color-user-bubble)" : "var(--color-assistant-bubble)",
          color: isUser ? "var(--color-user-text)" : "var(--color-assistant-text)",
          border: isUser ? "none" : "1px solid var(--color-border)",
          borderRadius: isUser
            ? "var(--radius-lg) var(--radius-lg) var(--space-1) var(--radius-lg)"
            : "var(--radius-lg) var(--radius-lg) var(--radius-lg) var(--space-1)",
          padding: "var(--space-3) var(--space-4)",
          boxShadow: isUser ? "none" : "var(--shadow-sm)",
          fontFamily: "var(--font-body)",
          fontSize: "var(--text-base)",
          lineHeight: 1.55,
        }}
      >
        {segments.map((seg, i) =>
          seg.type === "citation" ? (
            <CitationPill
              key={i}
              clauseId={seg.clauseId}
              page={seg.page}
              onClick={() => onCitationClick?.(seg.chunkId)}
            />
          ) : (
            <span key={i}>{seg.text}</span>
          )
        )}
        {isStreaming && <span className="typing-caret">▍</span>}
      </div>
    </div>
  );
}
