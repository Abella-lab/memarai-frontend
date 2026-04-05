# MemarAI — Project Plan

This document tracks what has been built, what is in progress, and what comes next.

---

## Current System Status

The core platform is fully operational end-to-end:

- User registration and login with JWT authentication
- Workspace creation scoped per user
- Document upload with automatic concept extraction and graph generation
- All five learning modes generating real AI content from uploaded documents
- Progress tracking persisted per user per concept
- Full frontend wired to the real API (no mock data in production paths)

---

## Phase 1 — Foundation ✅ Complete

| Item | Status |
|---|---|
| FastAPI project structure | ✅ |
| PostgreSQL schema (users, workspaces, concepts, progress) | ✅ |
| JWT authentication (register, login, /me) | ✅ |
| Workspace CRUD scoped per user | ✅ |
| Document upload endpoint | ✅ |
| LlamaIndex PDF/TXT parsing | ✅ |
| Groq LLM concept extraction | ✅ |
| NetworkX knowledge graph generation | ✅ |
| Chroma vector indexing | ✅ |
| Structured error responses | ✅ |
| CORS configuration | ✅ |
| Environment variable management | ✅ |

---

## Phase 2 — Learning Modes ✅ Complete

| Item | Status |
|---|---|
| Quiz generation (mixed question types) | ✅ |
| Story/scenario generation | ✅ |
| Micro-lessons + flashcards | ✅ |
| Tutor chat with citations and follow-ups | ✅ |
| Tutor streaming (SSE) | ✅ |
| Socratic questioning service | ✅ |
| Challenge MCQ with misconception distractors | ✅ |
| Explainer service (layered explanation) | ✅ |
| Progress update on mode completion | ✅ |

---

## Phase 3 — Frontend Integration ✅ Complete

| Item | Status |
|---|---|
| Typed API client (`lib/api.ts`) | ✅ |
| Auth pages (login, register) | ✅ |
| Route protection middleware | ✅ |
| Workspace sidebar from real API | ✅ |
| Create workspace form (name + subject + file) | ✅ |
| Upload with status polling | ✅ |
| Workspace page loading real data | ✅ |
| Concept sidebar from real store | ✅ |
| Quiz mode wired to API | ✅ |
| Story mode wired to API | ✅ |
| Micro-lessons mode wired to API | ✅ |
| Tutor mode wired to API with real chat history | ✅ |
| Mindmap mode using real graph data | ✅ |
| Progress updates on every mode interaction | ✅ |
| Navbar showing real user name + logout | ✅ |

---

## Phase 4 — Stability and Production Readiness 🔄 In Progress

| Item | Priority | Status |
|---|---|---|
| Alembic database migrations | High | ❌ Not started |
| Async ingestion pipeline (background tasks) | High | ❌ Not started |
| Dockerfiles for API and web | High | ❌ Not started |
| Fix docker-compose (add DB service, correct paths) | High | ❌ Not started |
| Rate limiting on AI endpoints | Medium | ❌ Not started |
| Streaming tutor wired in frontend | Medium | ❌ Not started |
| Multi-file workspace support | Medium | ❌ Not started |
| CI/CD pipeline (GitHub Actions) | Medium | ❌ Not started |
| Structured logging with request correlation | Medium | ❌ Not started |

---

## Phase 5 — Analytics and Teacher Tooling 📋 Planned

| Item | Priority |
|---|---|
| Per-user learning analytics dashboard | High |
| Concept mastery heatmap | Medium |
| Learning path recommendations based on progress | Medium |
| Teacher read-only workspace monitoring | Low |
| Export progress report | Low |

---

## Phase 6 — Scale and Expansion 📋 Planned

| Item | Notes |
|---|---|
| Multi-language support | Ethiopian language support (Amharic) |
| Curriculum alignment metadata | Map concepts to national curriculum standards |
| Collaborative workspaces | Shared workspaces for classrooms |
| Mobile-responsive hardening | Full mobile UX pass |
| Embedding lifecycle management | Re-index on concept updates |

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend framework | Next.js | 15 |
| Frontend language | TypeScript | 5 |
| UI components | shadcn/ui + Tailwind CSS | — |
| Graph visualization | React Flow (@xyflow/react) | 12 |
| State management | Zustand | 5 |
| Backend framework | FastAPI | 0.115 |
| Backend language | Python | 3.13 |
| ORM | SQLAlchemy | 2.0 |
| Database | PostgreSQL | 16 |
| Vector store | Chroma | 0.5 |
| Document parsing | LlamaIndex | 0.11 |
| LLM provider | Groq (Llama 3.3 70B) | — |
| LLM orchestration | LangChain | 0.3 |
| Auth | python-jose + bcrypt | — |

---

## Repository Structure

```
MemarAI/
├── apps/
│   ├── api/          # FastAPI backend
│   └── web/          # Next.js frontend
├── data/
│   └── workspaces/   # per-workspace file storage
├── docs/             # architecture and planning docs
├── packages/
│   ├── types/        # shared type contracts (planned)
│   └── ui/           # shared UI kit (planned)
└── scripts/          # utility scripts
```

---

## Git Workflow

```bash
# Feature development
git checkout -b feature/<name>
git add .
git commit -m "feat: <description>"
git push origin feature/<name>
# Open pull request into main

# Hotfix
git checkout -b fix/<name>
git commit -m "fix: <description>"
git push origin fix/<name>
```

Commit message convention: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`
