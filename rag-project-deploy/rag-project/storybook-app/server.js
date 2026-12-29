// server.js
// Small Express server. It holds the Gemini key on the server, so the key
// never reaches the browser. It serves the built React app (dist/) and
// exposes POST /api/ask for grounded answers.

import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "100kb" }));

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const DOC_TITLE = "49 CFR §571.301 — FMVSS No. 301 (Fuel System Integrity)";
const MAX_QUESTION = 500;
const MAX_CHUNKS = 8;

function buildSystemPrompt(chunks) {
  const context = chunks
    .map((c) => `[[${c.id}]] (page ${c.page}, clause ${c.clause_id}): ${c.text}`)
    .join("\n\n");

  return `You are Audit Assistant, a grounded Q&A tool over a single regulatory document: ${DOC_TITLE}.

Answer ONLY using the numbered source clauses below. Rules:
- Every factual claim must end with a citation token in the form [[chunk_id]], e.g. "...must not exceed 142 g [[c006]]."
- If a clause is only partially relevant, still cite it rather than guessing.
- If the answer is not contained in the provided clauses, say so plainly. Do not use outside knowledge.
- Keep answers concise: 2-5 sentences, plain language, no markdown headers.

SOURCE CLAUSES:
${context}`;
}

app.post("/api/ask", async (req, res) => {
  if (!GEMINI_KEY) {
    return res.status(500).json({ error: "Server is missing GEMINI_API_KEY." });
  }

  const { question, chunks } = req.body ?? {};
  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({ error: "A question is required." });
  }
  if (!Array.isArray(chunks) || chunks.length === 0) {
    return res.status(400).json({ error: "No source clauses were provided." });
  }

  // Keep only the fields we need, and cap the sizes.
  const safeChunks = chunks.slice(0, MAX_CHUNKS).map((c) => ({
    id: String(c.id ?? ""),
    page: Number(c.page) || 0,
    clause_id: String(c.clause_id ?? ""),
    text: String(c.text ?? "").slice(0, 2000),
  }));

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemPrompt(safeChunks) }] },
          contents: [{ role: "user", parts: [{ text: question.slice(0, MAX_QUESTION) }] }],
          generationConfig: { maxOutputTokens: 500, temperature: 0.2 },
        }),
      }
    );

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      console.error(`Gemini error ${upstream.status}: ${detail}`);
      return res.status(502).json({ error: `The AI service returned an error (${upstream.status}).` });
    }

    const data = await upstream.json();
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const answer = parts.map((p) => p.text ?? "").join("").trim();
    if (!answer) {
      return res.status(502).json({ error: "The AI service returned an empty answer. Try rephrasing." });
    }
    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not reach the AI service." });
  }
});

// Serve the built React app in production.
const distDir = path.join(__dirname, "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distDir, "index.html"));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
