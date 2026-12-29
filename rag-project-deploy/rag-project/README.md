Live demo:https://regulatory-doc-and-q-a.onrender.com/
# Audit Assistant — Regulatory RAG Chat

A complete, working RAG pipeline over a real regulatory PDF, plus a chat UI
built the way real design-system teams build UI: isolated components in
Storybook first, then assembled into an app.

**Source document:** 49 CFR §571.301 — FMVSS No. 301, *Fuel System Integrity*
(U.S. Federal Motor Vehicle Safety Standard, NHTSA). It's a real, public-domain
federal regulation with genuine clause numbering (S1, S5.6, S6.2(b), S7.3(a)…),
which is exactly the kind of hierarchical structure clause-level RAG needs to
prove itself against.

---

## 1. How the RAG pipeline works, end to end

```
data/fmvss301.txt  →  pipeline/make_pdf.py  →  data/fmvss301.pdf   (real, paginated PDF)
data/fmvss301.pdf  →  pipeline/chunk.py     →  pipeline/chunks.json (page + clause-anchored chunks)
chunks.json        →  pipeline/embed.py     →  pipeline/vector_store.pkl (TF-IDF vectors)
vector_store.pkl   →  pipeline/retrieve.py  →  top-k chunks for a query (cosine similarity)
```

**1. Chunking (`pipeline/chunk.py`)** — reads the PDF page-by-page with
`pdfplumber`, then splits each page's text on regulatory clause anchors
(`S1.`, `S5.6`, `S6.2(a)`, `S6.3(c)(2)(iii)`, …) using a regex. Every chunk
keeps three things a citation needs: which **page** it physically sits on,
which **clause_id** it is, and the clause **text**. This mirrors how a real
document-audit pipeline works — the point isn't just "split text into
~500-token windows," it's "split on the document's *own* structural units" so
a citation always points somewhere a human can verify.

**2. Embedding (`pipeline/embed.py`)** — vectorizes all 99 chunks with
scikit-learn's `TfidfVectorizer` (unigrams + bigrams). TF-IDF is a deliberate
choice for this project: it runs **fully offline**, needs no model download
and no API key, and is transparent — you can inspect exactly which terms
drove a match. It's a drop-in stand-in for a neural embedding model
(OpenAI/Voyage/sentence-transformers); the interface (`retrieve(query, k)` →
ranked chunks) is what stays the same if you swap it later.

**3. Retrieval (`pipeline/retrieve.py`)** — cosine similarity between the
query vector and every chunk vector, returns the top-k with a score. Try it:

```bash
python3 pipeline/retrieve.py "What is the fuel spillage limit after a rollover test?"
```

**4. Grounded generation + citations (the UI layer)** — the retrieved chunks
are stuffed into Claude's system prompt as a numbered list (`[[c006]] (page 1,
clause S5.6): ...`), with an instruction to end every factual claim with a
`[[chunk_id]]` token. The UI parses those tokens back out of the response and
renders each one as a clickable `CitationPill` that scrolls the `SourcePanel`
to the exact clause it came from. That round-trip — retrieved chunk id → model
citation token → clickable UI pill → highlighted source — is the actual
grounding/citation logic; everything else is plumbing around it.

The UI re-implements steps 2–3 in plain JavaScript (`src/rag/retrieval.js`)
so the deployed app has **no backend** — it's a static site that does
retrieval client-side and only calls out to Claude for generation.

---

## 2. Design-system workflow: Storybook first, then assembled

Three components were built and reviewed in isolation before ever being wired
together, each with multiple states as stories:

| Component | File | States in Storybook |
|---|---|---|
| `ChatBubble` | `src/components/ChatBubble.jsx` | user message, plain assistant answer, answer with inline citations, streaming |
| `CitationPill` | `src/components/CitationPill.jsx` | default, active/selected, long clause id, inline in a sentence |
| `SourcePanel` | `src/components/SourcePanel.jsx` | with an active/highlighted chunk, with nothing selected |

They share one token file (`src/tokens.css`) — a warm "paper + ink" palette
instead of default SaaS blue, since this is a *legal/regulatory* reading
surface, not a generic chat product. Only after all three looked right on
their own were they composed into `src/App.jsx`, which adds the actual
retrieval + Claude call and nothing else — the components themselves stay
dumb (props in, callbacks out), which is what makes them independently
testable in Storybook in the first place.

---

## 3. Running it

### Option A — try it right now, zero setup
Open **`audit-rag-chat.jsx`** (shared alongside this project) — it's the same
three components and the same TF-IDF retrieval, self-contained in one file,
running live in this chat. It calls Claude with no API key needed because the
artifact environment authenticates that for you. Ask it something like *"how
fast is the rear barrier for post-2006 vehicles?"* and click the citation pill
that appears.

### Option B — Storybook (see the components in isolation)
```bash
cd storybook-app
npm install
npm run storybook
```
Opens at `http://localhost:6006`. Browse to **Chat/ChatBubble**,
**Chat/CitationPill**, **Chat/SourcePanel** — each has multiple stories in the
sidebar, and you can edit props live via the Controls panel.

### Option C — the assembled app, running locally
```bash
cd storybook-app
cp .env.example .env
# edit .env and paste a real Anthropic API key (https://console.anthropic.com)
npm install
npm run dev
```
Opens at `http://localhost:5173`. This is the full chat UI, talking to Claude
directly from the browser using your key.

> **Going to production:** calling `api.anthropic.com` straight from client-side
> JS (as `src/rag/client.js` does for Option C) means your API key ships to
> every visitor's browser — fine for a local demo, not fine for anything
> public. For a real deployment, move `askGrounded()` behind a tiny backend
> route (or an Anthropic-managed proxy) that holds the key server-side and
> forwards `{question, retrievedChunks}` — no other code needs to change.

### Re-running the pipeline from scratch
```bash
cd pipeline
python3 make_pdf.py   # data/fmvss301.txt -> data/fmvss301.pdf
python3 chunk.py      # data/fmvss301.pdf -> chunks.json (page + clause anchored)
python3 embed.py      # chunks.json -> vector_store.pkl (TF-IDF)
python3 retrieve.py "your question here"
```
If you swap in a different PDF, only `chunk.py`'s clause-anchor regex may need
adjusting to match that document's numbering scheme (§, Article, Rule, GB
clause numbers, etc.) — the rest of the pipeline is document-agnostic.

---

## 4. File map

```
rag-project/
├── data/
│   ├── fmvss301.txt          cleaned source text
│   └── fmvss301.pdf          real, paginated PDF (this is what gets "audited")
├── pipeline/
│   ├── make_pdf.py           txt -> paginated PDF
│   ├── chunk.py               PDF -> page/clause-anchored chunks
│   ├── chunks.json            chunker output (99 chunks)
│   ├── embed.py                chunks -> TF-IDF vector store
│   ├── vector_store.pkl        embedder output
│   └── retrieve.py             CLI + cosine-similarity search function
└── storybook-app/
    ├── src/
    │   ├── components/         ChatBubble, CitationPill, SourcePanel (+ .stories.jsx each)
    │   ├── rag/                 retrieval.js (JS TF-IDF port), client.js (Claude call),
    │   │                        parseCitations.js, chunks.json (baked-in data)
    │   ├── App.jsx               assembled chat UI
    │   └── tokens.css            shared design tokens
    ├── .storybook/               Storybook config
    └── package.json
```
