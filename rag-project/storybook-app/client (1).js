// client.js
// Calls the Google Gemini API directly with the retrieved clauses in the
// system instruction, and asks the model to cite every claim with [[chunk_id]]
// tokens so the UI can turn them into <CitationPill> components.
//
// Replaces the earlier Anthropic version. The export is still askGrounded(),
// so no other file needs to change.
//
// Setup: put your Gemini key in .env as
//   VITE_GEMINI_API_KEY=AIza...
// Get a key at https://aistudio.google.com/apikey
// Note: this key is visible to anyone who opens the page (fine for local
// testing, not for a public deployment). See README "Going to production".

const MODEL = "gemini-2.5-flash";

const SYSTEM_PROMPT = (docTitle, contextBlock) => `You are Audit Assistant, a grounded Q&A tool over a single regulatory document: ${docTitle}.

Answer ONLY using the numbered source clauses below. Rules:
- Every factual claim must end with a citation token in the form [[chunk_id]], e.g. "...must not exceed 142 g [[c006]]."
- If a clause is only partially relevant, still cite it rather than guessing.
- If the answer is not contained in the provided clauses, say so plainly. Do not use outside knowledge.
- Keep answers concise: 2-5 sentences, plain language, no markdown headers.

SOURCE CLAUSES:
${contextBlock}`;

function formatContext(chunks) {
  return chunks
    .map((c) => `[[${c.id}]] (page ${c.page}, clause ${c.clause_id}): ${c.text}`)
    .join("\n\n");
}

export async function askGrounded(question, retrievedChunks) {
  const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY is missing. Add it to .env and restart npm run dev.");
  }

  const system = SYSTEM_PROMPT(
    "49 CFR §571.301 — FMVSS No. 301 (Fuel System Integrity)",
    formatContext(retrievedChunks)
  );

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: { maxOutputTokens: 500, temperature: 0.2 },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Gemini API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const text = parts.map((p) => p.text ?? "").join("").trim();

  if (!text) {
    throw new Error("Gemini returned an empty answer. Try rephrasing the question.");
  }
  return text;
}
