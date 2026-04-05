from __future__ import annotations

import hashlib
import math
import re
from pathlib import Path

from app.core.config import get_settings

try:
    import chromadb
    from chromadb.config import Settings as ChromaSettings
except Exception:
    chromadb = None
    ChromaSettings = None

VECTOR_DIM = 128


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def _embed(text: str) -> list[float]:
    vec = [0.0] * VECTOR_DIM
    for token in _tokenize(text):
        digest = hashlib.sha256(token.encode()).digest()
        idx = digest[0] % VECTOR_DIM
        weight = (digest[1] / 255.0) + 0.01
        vec[idx] += weight
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm else vec


def _chroma_dir() -> Path:
    root = get_settings().data_root.parent / "chroma"
    root.mkdir(parents=True, exist_ok=True)
    return root


def _client():
    if chromadb is None:
        raise RuntimeError("chromadb not installed")
    return chromadb.PersistentClient(
        path=str(_chroma_dir()),
        settings=ChromaSettings(anonymized_telemetry=False),
    )


def _col_name(workspace_id: str) -> str:
    return f"concepts_{workspace_id.replace('-', '_')}"


def upsert_concepts(workspace_id: str, concepts: list[dict]) -> int:
    if not concepts:
        return 0
    client = _client()
    col = client.get_or_create_collection(name=_col_name(workspace_id))
    ids, docs, metas, embeddings = [], [], [], []
    for c in concepts:
        cid = str(c["id"])
        title = str(c.get("title", "")).strip()
        desc = str(c.get("description", "")).strip()
        doc = f"{title}. {desc}"
        ids.append(cid)
        docs.append(doc)
        metas.append({"concept_id": cid, "workspace_id": workspace_id, "title": title, "chapter": c.get("chapter", "")})
        embeddings.append(_embed(doc))
    col.upsert(ids=ids, documents=docs, metadatas=metas, embeddings=embeddings)
    return len(ids)


def search_concepts(workspace_id: str, query: str, limit: int = 5) -> list[dict]:
    client = _client()
    col = client.get_or_create_collection(name=_col_name(workspace_id))
    result = col.query(query_embeddings=[_embed(query)], n_results=max(1, limit))
    ids = (result.get("ids") or [[]])[0]
    docs = (result.get("documents") or [[]])[0]
    metas = (result.get("metadatas") or [[]])[0]
    distances = (result.get("distances") or [[]])[0]
    rows = []
    for i, cid in enumerate(ids):
        dist = float(distances[i]) if i < len(distances) and distances[i] is not None else 1.0
        meta = metas[i] if i < len(metas) else {}
        rows.append({
            "concept_id": cid,
            "title": meta.get("title", ""),
            "chapter": meta.get("chapter", ""),
            "document": docs[i] if i < len(docs) else "",
            "relevance": round(1.0 / (1.0 + max(dist, 0.0)), 4),
        })
    return rows
