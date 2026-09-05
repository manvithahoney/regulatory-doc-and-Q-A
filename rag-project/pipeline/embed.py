"""
embed.py
Builds a local vector store over pipeline/chunks.json using TF-IDF
(scikit-learn). TF-IDF is used instead of a neural embedding model so the
whole pipeline runs offline with no model download / API key — swap in
sentence-transformers or a hosted embedding API later without touching the
retrieval or UI code.
"""
import json
import pickle
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer

ROOT = Path(__file__).resolve().parent.parent
CHUNKS_PATH = ROOT / "pipeline" / "chunks.json"
STORE_PATH = ROOT / "pipeline" / "vector_store.pkl"

def build():
    chunks = json.loads(CHUNKS_PATH.read_text())
    corpus = [c["text"] for c in chunks]

    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words="english",
        ngram_range=(1, 2),   # unigrams + bigrams: helps match short queries
        min_df=1,
    )
    matrix = vectorizer.fit_transform(corpus)

    with open(STORE_PATH, "wb") as f:
        pickle.dump({"vectorizer": vectorizer, "matrix": matrix, "chunks": chunks}, f)

    print(f"Embedded {len(chunks)} chunks -> {STORE_PATH} (vocab size: {len(vectorizer.vocabulary_)})")

if __name__ == "__main__":
    build()
