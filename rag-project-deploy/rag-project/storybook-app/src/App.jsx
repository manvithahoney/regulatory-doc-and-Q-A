import React, { useState, useRef, useEffect } from "react";
import ChatBubble from "./components/ChatBubble";
import SourcePanel from "./components/SourcePanel";
import { retrieve, getAllChunks } from "./rag/retrieval";
import { askGrounded } from "./rag/client";
import { parseCitations } from "./rag/parseCitations";

const DOC_TITLE = "49 CFR §571.301 — FMVSS No. 301 (Fuel System Integrity)";

const SUGGESTIONS = [
  "What's the fuel spillage limit during a rollover test?",
  "How fast does the rear moving barrier travel for vehicles made after 2006?",
  "Do alcohol-fuel vehicles need an anti-siphoning test?",
];

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      segments: [{ type: "text", text: `Ask me anything about ${DOC_TITLE}. Every answer is grounded in the actual clauses — click a citation to see the source.` }],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeChunkId, setActiveChunkId] = useState(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (activeChunkId) {
      document.getElementById(`source-${activeChunkId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeChunkId]);

  async function handleSend(question) {
    const q = (question ?? input).trim();
    if (!q || loading) return;

    setMessages((m) => [...m, { role: "user", segments: [{ type: "text", text: q }] }]);
    setInput("");
    setLoading(true);

    try {
      const retrieved = retrieve(q, 4);
      const answer = await askGrounded(q, retrieved);
      const segments = parseCitations(answer);
      setMessages((m) => [...m, { role: "assistant", segments }]);
      if (retrieved[0]) setActiveChunkId(retrieved[0].id);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "assistant", segments: [{ type: "text", text: `Sorry — the request failed: ${err.message}` }] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--color-paper)" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header
          style={{
            padding: "var(--space-4) var(--space-5)",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontFamily: "var(--font-ui)", fontWeight: 700, fontSize: "var(--text-lg)" }}>Audit Assistant</div>
            <div style={{ fontFamily: "var(--font-ui)", fontSize: "var(--text-xs)", color: "var(--color-ink-soft)" }}>
              Grounded chat over {DOC_TITLE}
            </div>
          </div>
          <button
            onClick={() => setPanelOpen((v) => !v)}
            style={{
              fontFamily: "var(--font-ui)", fontSize: "var(--text-sm)", padding: "6px 12px",
              borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)",
              background: "var(--color-paper-raised)", cursor: "pointer",
            }}
          >
            {panelOpen ? "Hide source" : "Show source"}
          </button>
        </header>

        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "var(--space-5)" }}>
          {messages.map((m, i) => (
            <ChatBubble key={i} role={m.role} segments={m.segments} onCitationClick={setActiveChunkId} />
          ))}
          {loading && (
            <ChatBubble role="assistant" isStreaming segments={[{ type: "text", text: "Retrieving relevant clauses…" }]} />
          )}
        </div>

        <div style={{ padding: "var(--space-3) var(--space-5)", borderTop: "1px solid var(--color-border)" }}>
          {messages.length <= 1 && (
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  style={{
                    fontFamily: "var(--font-ui)", fontSize: "var(--text-xs)", padding: "6px 12px",
                    borderRadius: "var(--radius-pill)", border: "1px solid var(--color-border)",
                    background: "var(--color-paper-raised)", cursor: "pointer",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            style={{ display: "flex", gap: "var(--space-2)" }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about the fuel system integrity standard…"
              style={{
                flex: 1, padding: "10px 14px", borderRadius: "var(--radius-md)",
                border: "1px solid var(--color-border)", fontFamily: "var(--font-body)", fontSize: "var(--text-base)",
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "10px 18px", borderRadius: "var(--radius-md)", border: "none",
                background: "var(--color-ink)", color: "var(--color-paper)",
                fontFamily: "var(--font-ui)", fontWeight: 600, cursor: loading ? "default" : "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              Send
            </button>
          </form>
        </div>
      </div>

      {panelOpen && (
        <SourcePanel
          docTitle={DOC_TITLE}
          chunks={getAllChunks()}
          activeChunkId={activeChunkId}
          onClose={() => setPanelOpen(false)}
        />
      )}
    </div>
  );
}
