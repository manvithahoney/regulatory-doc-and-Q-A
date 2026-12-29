// client.js
// Sends the question and the retrieved clauses to our own server (/api/ask).
// The server calls Gemini, so no API key is needed in the browser.

export async function askGrounded(question, retrievedChunks) {
  const response = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      chunks: retrievedChunks.map((c) => ({
        id: c.id,
        page: c.page,
        clause_id: c.clause_id,
        text: c.text,
      })),
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Server error ${response.status}`);
  }
  return data.answer;
}
