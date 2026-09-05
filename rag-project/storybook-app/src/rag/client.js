// client.js
// Calls the Anthropic API directly with the retrieved chunks stuffed into
// the system prompt, and asks Claude to cite every claim with [[chunk_id]]
// tokens so the UI can turn them into <CitationPill> components.
//
// Two ways this file gets its credentials:
//  1. Running as a Claude.ai Artifact: fetch("https://api.anthropic.com/v1/messages")
//     is authenticated automatically — no key needed, nothing to configure.
//  2. Running as this standalone Vite project on your own machine: you must
//     provide VITE_ANTHROPIC_API_KEY in a .env file (see README). The browser
//     talks to api.anthropic.com directly using the
//     "anthropic-dangerous-direct-browser-access" header — fine for a local
//     portfolio demo, NOT fine for a real deployed product (see README's
//     "going to production" section).

const SYSTEM_PROMPT = (contextBlock) => `You are Audit Assistant, a grounded Q&A tool over a single regulatory document: 49 CFR §571.301 (FMVSS No. 301, Fuel System Integrity).

Answer ONLY using the numbered source clauses below. Rules:
- Every factual claim must end with a citation token in the form [[chunk_id]], e.g. "...must not exceed 142 g [[c006]]."
- If a clause is only partially relevant, still cite it rather than guessing.
- If the answer is not contained in the provided clauses, say so plainly — do not use outside knowledge.
- Keep answers concise: 2-5 sentences, plain language, no markdown headers.

SOURCE CLAUSES:
${contextBlock}`;

function formatContext(chunks) {
  return chunks
    .map((c) => `[[${c.id}]] (page ${c.page}, clause ${c.clause_id}): ${c.text}`)
    .join("\n\n");
}

export async function askGrounded(question, retrievedChunks) {
  const system = SYSTEM_PROMPT(formatContext(retrievedChunks));

  const apiKey = import.meta.env?.VITE_ANTHROPIC_API_KEY;
  const headers = { "Content-Type": "application/json" };
  if (apiKey) {
    headers["x-api-key"] = apiKey;
    headers["anthropic-version"] = "2023-06-01";
    headers["anthropic-dangerous-direct-browser-access"] = "true";
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 500,
      system,
      messages: [{ role: "user", content: question }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Anthropic API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  return text;
}
