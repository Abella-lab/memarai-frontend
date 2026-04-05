from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from app.services.context_service import get_context_for_concept
from app.services.llm_service import build_history, invoke_groq, invoke_groq_json

_SYSTEM = """You are an expert tutor helping a student understand a concept from their textbook.
You give clear, accurate, concise answers grounded in the provided context.
You always respond with valid JSON only — no markdown, no extra text."""

_USER = """A student is asking about '{concept}'.

TEXTBOOK CONTEXT:
{context}

STUDENT MESSAGE: {message}

Return this exact JSON:
{{
  "reply": "your plain text answer to the student",
  "citations": [
    {{
      "source": "textbook.pdf",
      "page": 1,
      "excerpt": "relevant excerpt from the context"
    }}
  ],
  "suggested_followups": ["follow-up question 1", "follow-up question 2"]
}}

Rules:
- reply must be plain text, no markdown
- citations may be empty array but field must exist
- suggested_followups must have 2-3 items"""

_STREAM_SYSTEM = """You are an expert tutor. Answer the student's question clearly and concisely based on the textbook context provided."""

_STREAM_USER = """Concept: {concept}

TEXTBOOK CONTEXT:
{context}

Student: {message}

Answer directly and helpfully."""


def generate_tutor_reply(
    workspace_root: Path,
    workspace_id: str,
    concept_id: str,
    concept_title: str,
    message: str,
    history: list[dict] | None = None,
) -> dict:
    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    history_pairs = [(h["content"], "") for h in (history or []) if h.get("role") == "user"]
    lc_history = build_history([(h["content"], a["content"]) for h, a in zip(
        [x for x in (history or []) if x.get("role") == "user"],
        [x for x in (history or []) if x.get("role") == "assistant"],
    )]) if history else None

    result, _ = invoke_groq_json(
        _SYSTEM,
        _USER.format(concept=concept_title, context=context, message=message),
    )

    if not result or "reply" not in result:
        result = {
            "reply": f"I can help you understand {concept_title}. Could you clarify your question?",
            "citations": [],
            "suggested_followups": ["Can you give me an example?", "How does this relate to other concepts?"],
        }

    if "citations" not in result:
        result["citations"] = []
    if "suggested_followups" not in result:
        result["suggested_followups"] = []

    return {
        "workspace_id": workspace_id,
        "concept_id": concept_id,
        "mode": "tutor",
        "difficulty": "medium",
        "message_id": str(uuid4()),
        "reply": result.get("reply", ""),
        "citations": result.get("citations", []),
        "suggested_followups": result.get("suggested_followups", []),
    }


async def stream_tutor_reply(
    workspace_root: Path,
    workspace_id: str,
    concept_id: str,
    concept_title: str,
    message: str,
    history: list[dict] | None = None,
):
    """Async generator yielding SSE chunks then a final JSON payload."""
    import json as _json
    from app.services.llm_service import _llm

    context = get_context_for_concept(workspace_root, workspace_id, concept_title)
    prompt = _STREAM_USER.format(concept=concept_title, context=context, message=message)

    message_id = str(uuid4())
    full_reply = ""

    try:
        llm = _llm()
        from langchain_core.messages import HumanMessage, SystemMessage
        msgs = [SystemMessage(content=_STREAM_SYSTEM), HumanMessage(content=prompt)]
        async for chunk in llm.astream(msgs):
            token = chunk.content or ""
            full_reply += token
            yield f"data: {_json.dumps({'token': token})}\n\n"
    except Exception:
        full_reply = f"I can help you understand {concept_title}. Could you clarify your question?"
        yield f"data: {_json.dumps({'token': full_reply})}\n\n"

    final = {
        "workspace_id": workspace_id,
        "concept_id": concept_id,
        "mode": "tutor",
        "difficulty": "medium",
        "message_id": message_id,
        "reply": full_reply,
        "citations": [],
        "suggested_followups": ["Can you give me an example?", "How does this relate to other concepts?"],
    }
    yield f"data: {_json.dumps(final)}\n\n"
    yield "data: [DONE]\n\n"
