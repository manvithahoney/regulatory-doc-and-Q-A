// retrieval.js
// A small, dependency-free TF-IDF + cosine-similarity index, built in the
// browser from chunks.json. This is a JS port of pipeline/embed.py +
// pipeline/retrieve.py so the deployed app doesn't need a Python backend.
// Swap this module out for a call to a real vector DB / embedding API
// without touching any component code — retrieve() is the only contract.

import chunks from "./chunks.json";

const STOPWORDS = new Set([
  "the","a","an","of","to","in","and","or","is","are","be","this","that","for",
  "with","as","by","on","at","or","shall","must","any","each","from","which",
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.%\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function buildIndex(docs) {
  const df = new Map(); // term -> #docs containing it
  const docTokens = docs.map((d) => tokenize(d.text));

  docTokens.forEach((tokens) => {
    new Set(tokens).forEach((t) => df.set(t, (df.get(t) || 0) + 1));
  });

  const N = docs.length;
  const idf = new Map();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
  }

  const vectors = docTokens.map((tokens) => {
    const tf = new Map();
    tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    const vec = new Map();
    for (const [term, count] of tf.entries()) {
      vec.set(term, (count / tokens.length) * (idf.get(term) || 0));
    }
    return vec;
  });

  return { idf, vectors };
}

function cosineSim(vecA, vecB) {
  let dot = 0, normA = 0, normB = 0;
  for (const [term, weight] of vecA.entries()) {
    normA += weight * weight;
    if (vecB.has(term)) dot += weight * vecB.get(term);
  }
  for (const weight of vecB.values()) normB += weight * weight;
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

const { idf, vectors } = buildIndex(chunks);

function vectorizeQuery(query) {
  const tokens = tokenize(query);
  const tf = new Map();
  tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
  const vec = new Map();
  for (const [term, count] of tf.entries()) {
    if (!idf.has(term)) continue; // unseen term, no signal
    vec.set(term, (count / tokens.length) * idf.get(term));
  }
  return vec;
}

/** retrieve(query, k) -> top-k chunks with a similarity score, highest first */
export function retrieve(query, k = 4) {
  const qVec = vectorizeQuery(query);
  const scored = chunks.map((chunk, i) => ({
    ...chunk,
    score: cosineSim(qVec, vectors[i]),
  }));
  return scored
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export function getAllChunks() {
  return chunks;
}

export function getChunkById(id) {
  return chunks.find((c) => c.id === id);
}
