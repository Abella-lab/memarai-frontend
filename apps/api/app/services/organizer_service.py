from __future__ import annotations

from pathlib import Path
from uuid import NAMESPACE_URL, uuid5

from app.services.llm_service import invoke_gemini_json
from app.utils.json_utils import write_json

_MAX_EXCERPT = 12000

_SEED_TOPICS = (
    "Motion", "Distance", "Displacement", "Speed", "Velocity", "Acceleration",
    "Force", "Mass", "Weight", "Friction", "Momentum",
    "Newton's First Law", "Newton's Second Law", "Newton's Third Law",
    "Balanced and Unbalanced Forces",
)

_SYSTEM = """You are an expert educational curriculum designer specializing in structured learning.
Your task is to analyze raw textbook content and extract a complete, hierarchical curriculum structure.

You must:
- Identify distinct chapters or topic areas from the content
- Extract 3-6 key concepts per chapter
- Write clear, curriculum-accurate one-sentence descriptions
- Map prerequisite relationships between concepts (what must be understood first)
- Ensure the structure supports a progressive learning journey from foundational to advanced

You ALWAYS respond with valid JSON only. No markdown fences, no explanation text."""

_USER = """Analyze the following textbook content and extract a structured curriculum.

Return this exact JSON schema:
{{
  "subject": "the subject name",
  "chapters": [
    {{
      "title": "chapter title",
      "summary": "2-sentence chapter overview",
      "concepts": [
        {{
          "title": "concept title (concise, 1-5 words)",
          "description": "one precise sentence defining this concept",
          "summary": "2-3 sentence expanded explanation of this concept",
          "keywords": ["keyword1", "keyword2"],
          "prerequisites": ["title of concept that must be learned first", ...]
        }}
      ]
    }}
  ]
}}

Rules:
- Extract 3-6 chapters, each with 3-6 concepts (max 15 concepts total)
- Concept titles must be curriculum-standard terms
- prerequisites must reference exact titles of other concepts in this output
- descriptions must be factually accurate and grade-appropriate
- Order concepts within each chapter from foundational to advanced

TEXTBOOK CONTENT:
{excerpt}"""


def _cid(workspace_id: str, title: str) -> str:
    return str(uuid5(NAMESPACE_URL, f"{workspace_id}:{title.lower().strip()}"))


def _heuristic_fallback(workspace_id: str, text: str) -> list[dict]:
    lowered = text.lower()
    picked = [t for t in _SEED_TOPICS if t.lower().replace("'", "") in lowered] or list(_SEED_TOPICS[:10])
    return [
        {
            "id": _cid(workspace_id, t),
            "title": t,
            "description": f"{t} — a core concept in physics.",
            "chapter": "Core Concepts",
            "prerequisites": [],
            "mastery_level": 0,
        }
        for t in picked[:15]
    ]


def organize_content(workspace_id: str, workspace_root: Path, chunks: list[str]) -> tuple[dict, list[dict]]:
    """
    LangChain Gemini chain → structured chapters.json + flat concepts list.
    Returns (chapters_dict, concepts_list).
    """
    excerpt = "\n\n".join(chunks)[:_MAX_EXCERPT]
    parsed, _ = invoke_gemini_json(_SYSTEM, _USER.format(excerpt=excerpt))

    if not parsed or "chapters" not in parsed:
        concepts = _heuristic_fallback(workspace_id, excerpt)
        chapters_data: dict = {
            "subject": "Physics",
            "chapters": [{
                "title": "Core Concepts",
                "summary": "Fundamental physics concepts extracted from the material.",
                "concepts": [{"title": c["title"], "description": c["description"], "prerequisites": []} for c in concepts],
            }],
        }
    else:
        chapters_data = parsed
        concepts = []
        seen: set[str] = set()
        for ch in parsed.get("chapters", []):
            for raw in ch.get("concepts", []):
                title = str(raw.get("title", "")).strip()
                if not title or title.lower() in seen:
                    continue
                seen.add(title.lower())
                concepts.append({
                    "id": _cid(workspace_id, title),
                    "title": title,
                    "description": str(raw.get("description", "")).strip() or f"{title} concept.",
                    "summary": str(raw.get("summary", "")).strip(),
                    "keywords": [str(k).strip() for k in raw.get("keywords", []) if str(k).strip()],
                    "chapter": ch.get("title", ""),
                    "prerequisites": [str(p).strip() for p in raw.get("prerequisites", []) if str(p).strip()],
                    "mastery_level": 0,
                })

    write_json(workspace_root / "chapters.json", chapters_data)
    write_json(workspace_root / "concepts.json", concepts)
    return chapters_data, concepts
