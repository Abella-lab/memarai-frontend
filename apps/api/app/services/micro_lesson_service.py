from __future__ import annotations

from pathlib import Path

from app.services.context_service import get_context_for_concept
from app.services.llm_service import invoke_gemini_json

_SYSTEM = """You are an expert educational content designer. You always respond with valid JSON only — no markdown, no explanation."""

_USER = """Create micro-lessons about '{concept}' for a student.

TEXTBOOK CONTENT:
{context}

Return this exact JSON:
{{
  "difficulty": "easy",
  "lessons": [
    {{
      "id": "ml_1",
      "title": "lesson title",
      "content": "lesson content paragraph",
      "key_points": ["point 1", "point 2", "point 3"]
    }}
  ],
  "flashcards": [
    {{
      "front": "question or term",
      "back": "answer or definition"
    }}
  ]
}}

Rules:
- Include 2-4 lessons ordered from foundational to advanced
- Each lesson must have 2-4 key_points
- Include 3-5 flashcards
- flashcards field must always exist (use empty array if none)"""


def generate_micro_lessons(workspace_root: Path, workspace_id: str, concept_id: str, concept_title: str) -> dict:
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    result, _ = invoke_gemini_json(_SYSTEM, _USER.format(concept=concept_title, context=context))

    if not result or "lessons" not in result:
        result = {
            "difficulty": "easy",
            "lessons": [
                {
                    "id": "ml_1",
                    "title": f"Introduction to {concept_title}",
                    "content": f"{concept_title} is a fundamental concept.",
                    "key_points": ["Core definition", "Real-world application"],
                }
            ],
            "flashcards": [],
        }

    if "flashcards" not in result:
        result["flashcards"] = []

    return {
        "workspace_id": workspace_id,
        "concept_id": concept_id,
        "mode": "micro-lessons",
        "difficulty": result.get("difficulty", "easy"),
        "lessons": result.get("lessons", []),
        "flashcards": result.get("flashcards", []),
    }
