import { getChunkById } from "./retrieval";

const CITATION_TOKEN = /\[\[(c\d+)\]\]/g;

/**
 * Turns "...142 g [[c006]]." into ChatBubble segments:
 * [{type:"text", text:"...142 g "}, {type:"citation", chunkId:"c006", ...}, {type:"text", text:"."}]
 * Unknown chunk ids are dropped silently (defensive against model drift).
 */
export function parseCitations(answerText) {
  const segments = [];
  let lastIndex = 0;
  let match;

  while ((match = CITATION_TOKEN.exec(answerText)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", text: answerText.slice(lastIndex, match.index) });
    }
    const chunk = getChunkById(match[1]);
    if (chunk) {
      segments.push({
        type: "citation",
        chunkId: chunk.id,
        clauseId: chunk.clause_id,
        page: chunk.page,
      });
    }
    lastIndex = CITATION_TOKEN.lastIndex;
  }
  if (lastIndex < answerText.length) {
    segments.push({ type: "text", text: answerText.slice(lastIndex) });
  }
  return segments;
}
