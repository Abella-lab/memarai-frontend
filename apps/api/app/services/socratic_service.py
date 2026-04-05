from __future__ import annotations

from pathlib import Path

from app.services.context_service import get_context_for_concept
from app.services.llm_service import build_history, invoke_groq, invoke_groq_json

_QUESTION_SYSTEM = """You are a Socratic tutor guiding a student to deep understanding of physics.
Your method: ask one precise question at a time that forces the student to think, reason, and construct understanding.
You never give away answers. You never ask yes/no questions.
You escalate depth progressively: definition → application → analysis → synthesis.
Your questions are grounded strictly in the provided textbook content.
You ask questions that reveal whether the student truly understands — not just memorized."""

_QUESTION_DEPTH = {
    1: (
        "definition-level",
        "Ask the student to define or describe the concept in their own words. "
        "The question should reveal whether they understand the basic meaning, not just the textbook phrase."
    ),
    2: (
        "application-level",
        "Ask the student to apply the concept to a specific real-world situation. "
        "The question should require them to use the concept, not just describe it."
    ),
    3: (
        "analysis-level",
        "Ask the student to analyze a scenario where the concept interacts with other forces or variables. "
        "The question should require comparing, contrasting, or predicting outcomes."
    ),
    4: (
        "synthesis-level",
        "Ask the student to connect this concept to a broader principle or explain why it matters. "
        "The question should require integrating multiple ideas."
    ),
}

_EVAL_SYSTEM = """You are an expert physics educator evaluating a student's understanding.
You assess answers for conceptual accuracy, depth of reasoning, and use of correct terminology.
You give specific, constructive feedback that helps the student improve.
You identify exactly what the student got right and what needs clarification.
You always respond with valid JSON only — no markdown, no extra text."""

_EVAL_USER = """Evaluate this student's answer about '{concept}'.

TEXTBOOK CONTENT (ground truth):
{context}

QUESTION ASKED:
{question}

STUDENT'S ANSWER:
{answer}

Assess the answer and return this exact JSON:
{{
  "correct": true or false,
  "confidence": a float from 0.0 to 1.0 representing depth of understanding,
  "feedback": "2-3 sentences: acknowledge what they got right, then precisely identify the gap or error",
  "hint": "one targeted sentence guiding them toward the correct understanding (empty string if fully correct)",
  "key_concept_addressed": true or false
}}

Scoring guide:
- confidence 0.8-1.0: accurate, uses correct terminology, shows genuine understanding
- confidence 0.5-0.79: partially correct, missing key detail or precision
- confidence 0.2-0.49: shows some awareness but fundamental misunderstanding present
- confidence 0.0-0.19: incorrect or off-topic"""


def get_socratic_question(
    workspace_root: Path,
    workspace_id: str,
    concept_title: str,
    question_number: int = 1,
    history_pairs: list[tuple[str, str]] | None = None,
) -> dict:
    """
    Groq — fast Socratic question generation.
    Depth increases with question_number. Supports conversation history for continuity.
    """
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    depth_label, depth_instruction = _QUESTION_DEPTH.get(
        question_number, _QUESTION_DEPTH[4]
    )

    user = (
        f"You are teaching '{concept_title}' to a student.\n\n"
        f"TEXTBOOK CONTENT:\n{context}\n\n"
        f"This is question {question_number} in the Socratic sequence.\n"
        f"Depth required: {depth_label}\n"
        f"Instruction: {depth_instruction}\n\n"
        f"Generate ONE Socratic question about '{concept_title}' at the {depth_label} depth.\n"
        "Return only the question text — no preamble, no labels, no explanation."
    )

    history = build_history(history_pairs) if history_pairs else None
    question, provider = invoke_groq(_QUESTION_SYSTEM, user, history=history)

    return {
        "concept": concept_title,
        "question_number": question_number,
        "depth": depth_label,
        "question": question,
        "provider": provider,
    }


def evaluate_answer(
    workspace_root: Path,
    workspace_id: str,
    concept_title: str,
    question: str,
    answer: str,
) -> dict:
    """Groq — LLM-based answer evaluation with structured JSON output."""
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    result, provider = invoke_groq_json(
        _EVAL_SYSTEM,
        _EVAL_USER.format(
            concept=concept_title,
            context=context,
            question=question,
            answer=answer,
        ),
    )

    if not result or "correct" not in result:
        length = len(answer.strip())
        result = {
            "correct": length >= 50,
            "confidence": min(0.85, length / 250),
            "feedback": (
                "Your answer shows some understanding. Try to be more specific and use the correct terminology."
                if length >= 20
                else "Your answer is too brief. Explain the concept in your own words with a concrete example."
            ),
            "hint": "Think about the core definition and how it applies to a real situation.",
            "key_concept_addressed": length >= 30,
        }

    result["provider"] = provider
    return result
