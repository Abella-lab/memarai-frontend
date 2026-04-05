from __future__ import annotations

import tempfile
from pathlib import Path

from app.utils.json_utils import write_json

try:
    from llama_index.core import SimpleDirectoryReader
    from llama_index.core.node_parser import SentenceSplitter
except Exception:
    SimpleDirectoryReader = None
    SentenceSplitter = None


def _parse_pdf_bytes(pdf_bytes: bytes, filename: str) -> list[str]:
    """Use LlamaIndex to parse PDF into text chunks."""
    if SimpleDirectoryReader is None or SentenceSplitter is None:
        # Fallback: raw decode
        text = pdf_bytes.decode("utf-8", errors="ignore")
        return [text[i : i + 500] for i in range(0, min(len(text), 15000), 400)] if text.strip() else []

    with tempfile.TemporaryDirectory(prefix="bookmind_parse_") as tmp:
        src = Path(tmp) / filename
        src.write_bytes(pdf_bytes)
        try:
            reader = SimpleDirectoryReader(input_files=[str(src)])
            docs = reader.load_data()
        except Exception:
            return []

    if not docs:
        return []

    splitter = SentenceSplitter(chunk_size=512, chunk_overlap=64)
    nodes = splitter.get_nodes_from_documents(docs)
    return [n.get_content().strip() for n in nodes if n.get_content().strip()]


def parse_and_store(workspace_root: Path, pdf_bytes: bytes, filename: str) -> list[str]:
    """Parse PDF, save chunks to context.json, return chunks."""
    chunks = _parse_pdf_bytes(pdf_bytes, filename)
    write_json(workspace_root / "context.json", chunks)
    return chunks
