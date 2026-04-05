from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from app.services.context_service import get_context_for_concept
from app.services.llm_service import invoke_gemini_json

_SYSTEM = """You are an expert assessment designer. You always respond with valid JSON only — no markdown, no explanation."""

_USER = """Create a quiz about '{concept}' for a student.

TEXTBOOK CONTENT:
{context}

Return this exact JSON:
{{
  "difficulty": "medium",
  "questions": [
    {{
      "id": "q1",
      "type": "single",
      "prompt": "question text",
      "options": ["A. option", "B. option", "C. option", "D. option"],
      "answer_key": ["A"],
      "explanation": "why this answer is correct"
    }},
    {{
      "id": "q2",
      "type": "multiple",
      "prompt": "question text",
      "options": ["A. option", "B. option", "C. option", "D. option"],
      "answer_key": ["A", "C"],
      "explanation": "why these answers are correct"
    }},
    {{
      "id": "q3",
      "type": "short",
      "prompt": "question text",
      "answer_key": ["expected answer"],
      "explanation": "explanation of the correct answer"
    }}
  ]
}}

Rules:
- Include 3-5 questions mixing single, multiple, and short types
- options is required for single and multiple, omit for short
- answer_key is always an array"""


def generate_quiz(workspace_root: Path, workspace_id: str, concept_id: str, concept_title: str) -> dict:
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    result, _ = invoke_gemini_json(_SYSTEM, _USER.format(concept=concept_title, context=context))

    if not result or "questions" not in result:
        result = {
            "difficulty": "medium",
            "questions": [
                {
                    "id": str(uuid4()),
                    "type": "single",
                    "prompt": f"Which of the following best describes {concept_title}?",
                    "options": ["A. Option A", "B. Option B", "C. Option C", "D. Option D"],
                    "answer_key": ["A"],
                    "explanation": "Fallback question — LLM unavailable.",
                }
            ],
        }

    for i, q in enumerate(result.get("questions", [])):
        if not q.get("id"):
            q["id"] = f"q{i + 1}"
        if "answer_key" not in q:
            q["answer_key"] = []

    return {
        "workspace_id": workspace_id,
        "concept_id": concept_id,
        "mode": "quiz",
        "difficulty": result.get("difficulty", "medium"),
        "questions": result.get("questions", []),
    }
