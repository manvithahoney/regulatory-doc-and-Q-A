"""
retrieve.py
Cosine-similarity retrieval over the local vector store.
Run directly for a CLI demo:  python3 pipeline/retrieve.py "your question"
"""
import pickle
import sys
from pathlib import Path
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parent.parent
STORE_PATH = ROOT / "pipeline" / "vector_store.pkl"

def load_store():
    with open(STORE_PATH, "rb") as f:
        return pickle.load(f)

def retrieve(query: str, k: int = 4, store=None):
    store = store or load_store()
    q_vec = store["vectorizer"].transform([query])
    sims = cosine_similarity(q_vec, store["matrix"]).flatten()
    top_idx = sims.argsort()[::-1][:k]
    results = []
    for i in top_idx:
        if sims[i] <= 0:
            continue
        chunk = store["chunks"][i]
        results.append({**chunk, "score": round(float(sims[i]), 4)})
    return results

if __name__ == "__main__":
    query = " ".join(sys.argv[1:]) or "What is the fuel spillage limit after a rollover test?"
    print(f"Query: {query}\n")
    for r in retrieve(query):
        print(f"[{r['score']}] p.{r['page']}  {r['clause_id']}  — {r['heading']}")
        print(f"   {r['text'][:160]}...\n")
