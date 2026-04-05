from __future__ import annotations

from pathlib import Path

from app.services.context_service import get_context_for_concept
from app.services.llm_service import invoke_gemini_json, invoke_groq_json

_GEN_SYSTEM = """You are an expert physics assessment designer creating high-quality multiple choice questions.
Your questions test deep conceptual understanding — never simple recall or definition lookup.
You craft distractors that represent common misconceptions, making them plausible but clearly wrong on reflection.
You ground every question strictly in the provided textbook content.
You always respond with valid JSON only — no markdown, no explanation."""

_GEN_USER = """Create a challenging multiple choice question about '{concept}' for a high school physics student.

TEXTBOOK CONTENT:
{context}

The question must:
- Require genuine understanding of '{concept}', not just memorization
- Present a scenario or problem that applies the concept
- Have exactly 4 options (A, B, C, D)
- Have distractors that reflect real student misconceptions about '{concept}'
- Have one unambiguously correct answer supported by the textbook content

Return this exact JSON:
{{
  "type": "mcq",
  "question": "the full question text, including any scenario or context needed",
  "options": [
    "A. first option",
    "B. second option", 
    "C. third option",
    "D. fourth option"
  ],
  "correct_option": "A",
  "explanation": "2-3 sentences explaining why the correct answer is right AND why each distractor is wrong",
  "difficulty": "medium",
  "concept_tested": "{concept}"
}}"""

_EVAL_SYSTEM = """You are an educational evaluator scoring a student's answer to a physics challenge question.
You always respond with valid JSON only."""

_EVAL_USER = """A student answered a physics challenge question about '{concept}'.

Question: {question}
Correct answer: {correct_option}
Student's answer: {student_answer}

Return this exact JSON:
{{
  "correct": true or false,
  "score": integer from 0 to 100,
  "feedback": "1-2 sentences: if correct, reinforce the key insight; if wrong, explain the correct reasoning without just restating the answer"
}}"""


def generate_challenge(workspace_root: Path, workspace_id: str, concept_title: str) -> dict:
    """Gemini — generates precise MCQ with curriculum-grounded distractors."""
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    result, provider = invoke_gemini_json(
        _GEN_SYSTEM,
        _GEN_USER.format(concept=concept_title, context=context),
    )

    if not result or "question" not in result:
        result = {
            "type": "mcq",
            "question": f"Which of the following best describes {concept_title}?",
            "options": ["A. Option A", "B. Option B", "C. Option C", "D. Option D"],
            "correct_option": "A",
            "explanation": "Fallback question — LLM unavailable. Check API configuration.",
            "difficulty": "medium",
            "concept_tested": concept_title,
        }

    result["provider"] = provider
    return result


def evaluate_challenge(
    workspace_root: Path,
    workspace_id: str,
    concept_title: str,
    question: str,
    correct_option: str,
    student_answer: str,
) -> dict:
    """Groq — fast, accurate answer evaluation."""
    result, provider = invoke_groq_json(
        _EVAL_SYSTEM,
        _EVAL_USER.format(
            concept=concept_title,
            question=question,
            correct_option=correct_option,
            student_answer=student_answer,
        ),
    )

    if not result or "correct" not in result:
        is_correct = student_answer.strip().upper().startswith(correct_option.strip().upper())
        result = {
            "correct": is_correct,
            "score": 100 if is_correct else 0,
            "feedback": "Correct! Well done." if is_correct else f"The correct answer was {correct_option}.",
        }

    result["provider"] = provider
    return result
