"""
chunk.py
Reads data/fmvss301.pdf page-by-page (pdfplumber) and splits each page's text
into clause-level chunks. Every chunk carries:
  - id            stable chunk id
  - page          PDF page number the clause physically appears on
  - clause_id     regulatory clause number (S6.2(b), S7.3(a)(3), ...)
  - heading       short label for the clause (first ~8 words)
  - text          the clause text itself

This is the same shape as a real audit pipeline: page-anchored, clause-anchored,
so a citation can always point back to an exact page + clause.
"""
import json
import re
from pathlib import Path
import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "data" / "fmvss301.pdf"
OUT_PATH = ROOT / "pipeline" / "chunks.json"

# Matches clause anchors like S1.  S5.1  S6.2(a)  S6.3(c)(2)(i)  S8.1(a)
CLAUSE_RE = re.compile(r"(S\d+(?:\.\d+)*(?:\([a-z]\))?(?:\(\d+\))?(?:\([ivx]+\))?)\.?\s")

def split_into_clauses(page_text: str):
    """Split a page's raw text into (clause_id, text) pairs."""
    matches = list(CLAUSE_RE.finditer(page_text))
    if not matches:
        return []
    spans = []
    for i, m in enumerate(matches):
        start = m.start()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(page_text)
        clause_id = m.group(1)
        text = page_text[start:end].strip()
        # Filter noise: page-number-only fragments, footers, empty text
        if len(text) < 15:
            continue
        spans.append((clause_id, text))
    return spans

def make_heading(text: str) -> str:
    words = text.split()
    heading = " ".join(words[1:9])  # skip the clause number itself
    return heading + ("…" if len(words) > 9 else "")

def build():
    chunks = []
    cid = 0
    with pdfplumber.open(PDF_PATH) as pdf:
        for page_number, page in enumerate(pdf.pages, start=1):
            raw = page.extract_text() or ""
            for clause_id, text in split_into_clauses(raw):
                cid += 1
                chunks.append({
                    "id": f"c{cid:03d}",
                    "page": page_number,
                    "clause_id": clause_id,
                    "heading": make_heading(text),
                    "text": text,
                })

    OUT_PATH.write_text(json.dumps(chunks, indent=2))
    print(f"Extracted {len(chunks)} clause-level chunks from {PDF_PATH.name} -> {OUT_PATH}")
    return chunks

if __name__ == "__main__":
    build()
