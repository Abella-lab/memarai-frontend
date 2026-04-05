from __future__ import annotations

from pathlib import Path

from app.services.context_service import get_context_for_concept
from app.services.llm_service import invoke_gemini

_SYSTEM = """You are an expert physics teacher who explains concepts with exceptional clarity.
You ground every explanation strictly in the provided textbook content.
You use a layered approach: simple → deeper → applied.
You make abstract concepts tangible through real-world analogies.
You write for high school students — precise but accessible."""

_USER = """Explain the concept of '{concept}' using the textbook content below as your primary source.

TEXTBOOK CONTENT:
{context}

Write a complete, layered explanation structured as follows:

**1. Core Definition**
A clear, precise 1-2 sentence definition using curriculum-accurate language.

**2. Intuitive Understanding**
Explain the concept using a vivid real-world analogy that a student can immediately relate to.
Connect the analogy back to the formal definition.

**3. Key Principle or Formula**
State the governing principle, law, or formula (if applicable).
Explain what each component means in plain language.

**4. Worked Example**
Walk through one concrete, step-by-step example showing the concept in action.
Use numbers or scenarios from everyday life.

**5. Common Misconceptions**
Identify 1-2 things students commonly misunderstand about this concept and correct them.

**6. Connection to Other Concepts**
Briefly explain how this concept connects to or builds upon related ideas.

Be thorough but concise. Every sentence must add value."""

def explain_concept(workspace_root: Path, workspace_id: str, concept_title: str) -> dict:
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    text, provider = invoke_gemini(_SYSTEM, _USER.format(concept=concept_title, context=context))
    return {"concept": concept_title, "explanation": text, "provider": provider}
