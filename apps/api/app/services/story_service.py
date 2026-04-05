from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from app.services.context_service import get_context_for_concept
from app.services.llm_service import invoke_gemini_json

_SYSTEM = """You are a master educational storyteller. You always respond with valid JSON only — no markdown, no explanation."""

_USER = """Create an immersive story that teaches '{concept}' to a student.

TEXTBOOK CONTENT:
{context}

Return this exact JSON:
{{
  "difficulty": "medium",
  "scenario": "A vivid 3-4 sentence real-world scenario that brings {concept} to life. Use a specific location, character, and moment. Show the physics happening through sensory details.",
  "questions": [
    {{
      "id": "q1",
      "type": "short-answer",
      "prompt": "A thought-provoking question that requires understanding {concept} to answer"
    }},
    {{
      "id": "q2",
      "type": "multiple-choice",
      "prompt": "A scenario-based question about {concept}",
      "options": ["A. option", "B. option", "C. option", "D. option"]
    }}
  ]
}}

Rules:
- scenario must be vivid and specific, not generic
- Include 1-3 questions mixing short-answer and multiple-choice
- options is required only for multiple-choice"""


def generate_story(workspace_root: Path, workspace_id: str, concept_id: str, concept_title: str) -> dict:
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    result, _ = invoke_gemini_json(_SYSTEM, _USER.format(concept=concept_title, context=context))

    if not result or "scenario" not in result:
        result = {
            "difficulty": "medium",
            "scenario": f"Imagine you are observing {concept_title} in action in the real world.",
            "questions": [
                {
                    "id": "q1",
                    "type": "short-answer",
                    "prompt": f"In your own words, explain what {concept_title} means and give one real-world example.",
                }
            ],
        }

    for i, q in enumerate(result.get("questions", [])):
        if not q.get("id"):
            q["id"] = f"q{i + 1}"

    return {
        "workspace_id": workspace_id,
        "concept_id": concept_id,
        "mode": "story",
        "difficulty": result.get("difficulty", "medium"),
        "scenario": result.get("scenario", ""),
        "questions": result.get("questions", []),
    }
