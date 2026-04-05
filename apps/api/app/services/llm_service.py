from __future__ import annotations

import json
import re
from time import sleep
from typing import Any

from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_groq import ChatGroq

from app.core.config import get_settings

_MODEL = "llama-3.3-70b-versatile"
_MAX_RETRIES = 3
_BACKOFF = 0.6

# ── prompt templates ──────────────────────────────────────────────────────────

_SINGLE = ChatPromptTemplate.from_messages([
    ("system", "{system}"),
    ("human", "{input}"),
])

_MULTI = ChatPromptTemplate.from_messages([
    ("system", "{system}"),
    MessagesPlaceholder(variable_name="history"),
    ("human", "{input}"),
])

_str_parser = StrOutputParser()


def _llm() -> ChatGroq:
    s = get_settings()
    if not s.groq_api_key:
        raise RuntimeError("GROQ_API_KEY missing")
    return ChatGroq(model=_MODEL, temperature=0.3, api_key=s.groq_api_key)


def _run(system: str, user: str, history: list | None) -> str:
    llm = _llm()
    template = _MULTI if history is not None else _SINGLE
    chain = template | llm | _str_parser
    payload = {"system": system, "input": user}
    if history is not None:
        payload["history"] = history
    return chain.invoke(payload).strip()


def _run_with_retry(system: str, user: str, history: list | None) -> str:
    for attempt in range(1, _MAX_RETRIES + 1):
        try:
            text = _run(system, user, history)
            if text:
                return text
        except Exception:
            if attempt < _MAX_RETRIES:
                sleep(_BACKOFF * attempt)
    raise RuntimeError("Groq call failed after retries")


def _strip_json(text: str) -> Any:
    fenced = re.search(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.DOTALL | re.IGNORECASE)
    raw = fenced.group(1) if fenced else text
    if not fenced:
        obj = re.search(r"(\{.*\}|\[.*\])", raw, re.DOTALL)
        raw = obj.group(1) if obj else raw
    return json.loads(raw)


# ── public API ────────────────────────────────────────────────────────────────

def invoke_llm(system: str, user: str, history: list | None = None) -> tuple[str, str]:
    """Single entry point — Groq Llama 3.3 70b, falls back to mock on failure."""
    try:
        return _run_with_retry(system, user, history), _MODEL
    except Exception:
        return f"[mock] {user[:100]}", "mock"


def invoke_llm_json(system: str, user: str) -> tuple[Any, str]:
    """Groq call expecting a JSON response."""
    text, provider = invoke_llm(system, user)
    try:
        return _strip_json(text), provider
    except (json.JSONDecodeError, ValueError):
        return {}, provider





# Aliases — all services use these names, all route to Groq
def invoke_gemini(system: str, user: str, history: list | None = None) -> tuple[str, str]:
    return invoke_llm(system, user, history)


def invoke_groq(system: str, user: str, history: list | None = None) -> tuple[str, str]:
    return invoke_llm(system, user, history)


def invoke_gemini_json(system: str, user: str) -> tuple[Any, str]:
    return invoke_llm_json(system, user)


def invoke_groq_json(system: str, user: str) -> tuple[Any, str]:
    return invoke_llm_json(system, user)


def build_history(pairs: list[tuple[str, str]]) -> list:
    """Convert [(human_msg, ai_msg), ...] into LangChain message objects."""
    history = []
    for human, ai in pairs:
        history.append(HumanMessage(content=human))
        history.append(AIMessage(content=ai))
    return history
