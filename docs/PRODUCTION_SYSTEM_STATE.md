# MemarAI — Production System State

This document describes the current implemented state of the MemarAI system as of the latest release. It serves as the authoritative reference for architecture, data models, API contracts, and operational behavior.

---

## 1. System Overview

MemarAI is a full-stack AI-powered adaptive learning platform. Users create personal accounts, upload study documents, and the system transforms those documents into structured learning experiences across five distinct modes.

**Core capabilities:**
- Document ingestion and concept extraction via LLM
- Knowledge graph generation with prerequisite relationships
- Five AI-driven learning modes per concept
- Per-user workspace and progress isolation
- JWT-based authentication

---

## 2. Runtime Architecture

### Components

| Component | Technology | Role |
|---|---|---|
| Web App | Next.js 15, TypeScript | UI, routing, state management |
| API | FastAPI, Python 3.13 | Business logic, auth, data access |
| Relational DB | PostgreSQL 16 | Users, workspaces, concepts, progress |
| File Store | Local filesystem | Uploaded documents, parsed chunks, graph JSON |
| Vector Store | Chroma (embedded) | Concept embeddings for semantic search |
| LLM Gateway | Groq (Llama 3.3 70B) via LangChain | Content generation, concept extraction |
| Document Parser | LlamaIndex | PDF/TXT/MD parsing and chunking |

### Ports

| Service | Port |
|---|---|
| Next.js frontend | 3000 |
| FastAPI backend | 8001 |
| PostgreSQL | 5432 |
| Chroma | in-process (no separate port) |

### Network Boundaries

- Public: frontend (3000) and API (8001) only
- Private: PostgreSQL, Chroma, filesystem
- Secrets: environment variables only, never in source

---

## 3. Database Schema

### `users`
| Column | Type | Notes |
|---|---|---|
| id | integer PK | auto-increment |
| name | string | display name |
| email | string UNIQUE | login identifier |
| hashed_password | string | bcrypt hash |
| created_at | timestamptz | UTC |

### `workspaces`
| Column | Type | Notes |
|---|---|---|
| id | string PK | UUID |
| user_id | integer FK → users | ownership |
| name | string | |
| subject | string | |
| status | string | `empty \| processing \| ready \| error` |
| file_count | integer | |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### `concepts`
| Column | Type | Notes |
|---|---|---|
| id | string PK | UUID5 deterministic from workspace+title |
| workspace_id | string FK → workspaces | |
| title | string | |
| description | text | |
| summary | text | |
| keywords | text | JSON array |
| prerequisites | text | JSON array of concept titles |
| chapter | string | |
| order_index | integer | display order |

### `progress_records`
| Column | Type | Notes |
|---|---|---|
| id | string PK | UUID |
| user_id | string | authenticated user |
| concept_id | string FK → concepts | |
| status | string | `not-started \| in-progress \| mastered` |
| last_mode | string | last learning mode used |
| score | float | 0.0 – 1.0 |
| updated_at | timestamptz | |
| created_at | timestamptz | |

---

## 4. Authentication

- **Mechanism:** JWT Bearer tokens (HS256)
- **Token lifetime:** 7 days
- **Password hashing:** bcrypt
- **Protected routes:** all workspace, learning, progress, and search endpoints
- **Public routes:** `POST /auth/register`, `POST /auth/login`, `GET /health`

Token flow:
```
POST /auth/register or /auth/login
  → returns { token, user }
  → client stores token in localStorage (Zustand persist) + cookie (for middleware)
  → all subsequent requests include Authorization: Bearer <token>
  → middleware redirects unauthenticated requests to /login
```

---

## 5. Data Flow

### Upload Pipeline

```
User uploads file (PDF / TXT / MD)
  → POST /workspace/{id}/upload
  → LlamaIndex parses document into text chunks
  → Chunks saved to data/workspaces/{id}/context.json
  → Groq LLM extracts structured curriculum (chapters → concepts → prerequisites)
  → Concepts saved to PostgreSQL (concepts table)
  → NetworkX builds dependency graph → saved to graph.json
  → Chroma indexes concept embeddings
  → Workspace status set to "ready"
  → Response includes full concepts list + graph
```

### Learning Flow

```
User selects concept + learning mode
  → Frontend calls POST /workspace/{id}/{mode}
  → Backend retrieves relevant context chunks via Chroma similarity search
  → Groq generates mode-specific structured content
  → Frontend renders content
  → User interacts
  → Frontend calls POST /workspace/{id}/progress
  → Progress persisted to progress_records table
```

---

## 6. API Contract

Base path: `/api/v1`

### Auth Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | `{name, email, password}` → `{token, user}` |
| POST | `/auth/login` | Public | `{email, password}` → `{token, user}` |
| GET | `/auth/me` | Required | Returns current user profile |

### Workspace Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/workspace` | Required | Create workspace `{name, subject}` |
| GET | `/workspace` | Required | List authenticated user's workspaces |
| GET | `/workspace/{id}` | Required | Single workspace |
| GET | `/workspace/{id}/full` | Required | Workspace + concepts + graph + progress |
| GET | `/workspace/{id}/status` | Required | Processing status |
| GET | `/workspace/{id}/concepts` | Required | Concept list |
| GET | `/workspace/{id}/concept/{cid}` | Required | Single concept |
| GET | `/workspace/{id}/graph` | Required | Graph nodes and edges |
| GET | `/workspace/{id}/learning-path` | Required | Recommended order + focus areas |
| POST | `/workspace/{id}/upload` | Required | Upload document (multipart/form-data) |

### Learning Endpoints

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/workspace/{id}/story` | Required | `{concept_id}` |
| POST | `/workspace/{id}/quiz` | Required | `{concept_id}` |
| POST | `/workspace/{id}/micro-lessons` | Required | `{concept_id}` |
| POST | `/workspace/{id}/tutor` | Required | `{concept_id, message, history[]}` |
| POST | `/workspace/{id}/tutor/stream` | Required | `{concept_id, message, history[]}` → SSE |

### Progress Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/workspace/{id}/progress` | Required | All concept progress for workspace |
| POST | `/workspace/{id}/progress` | Required | `{concept_id, status, last_mode, score}` |

### Other

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/search` | Required | `?q=&workspace_id=&limit=` |
| GET | `/health` | Public | `{status, service}` |

### Error Response Format

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Workspace not found"
  }
}
```

Standard codes: `BAD_REQUEST`, `AUTH_INVALID_TOKEN`, `NOT_FOUND`, `CONFLICT`, `VALIDATION_ERROR`, `INTERNAL_SERVER_ERROR`

---

## 7. LLM Strategy

All LLM calls route through a single `llm_service.py` layer:

| Task | Model | Notes |
|---|---|---|
| Concept extraction | Groq Llama 3.3 70B | JSON output, structured curriculum |
| Quiz generation | Groq Llama 3.3 70B | JSON output, 3–5 questions |
| Story generation | Groq Llama 3.3 70B | JSON output, scenario + questions |
| Micro-lessons | Groq Llama 3.3 70B | JSON output, lessons + flashcards |
| Tutor chat | Groq Llama 3.3 70B | Plain text reply + citations |
| Challenge MCQ | Groq Llama 3.3 70B | JSON output, misconception-based distractors |
| Socratic questions | Groq Llama 3.3 70B | Plain text, depth-escalating |

**Retry strategy:** 3 attempts with 0.6s backoff. Falls back to a structured mock response if all attempts fail so the frontend never receives an unhandled error.

---

## 8. File Storage Layout

```
data/
├── chroma/                          # Chroma vector store (all workspaces)
└── workspaces/
    └── {workspace_id}/
        ├── files/
        │   └── {original_filename}  # uploaded document
        ├── context.json             # parsed text chunks
        ├── concepts.json            # extracted concept list
        ├── chapters.json            # chapter structure
        └── graph.json               # knowledge graph (nodes + edges)
```

---

## 9. Frontend Architecture

### State Management (Zustand)

| Store | Contents |
|---|---|
| `workspaceStore` | workspace, concepts, graph, progress, selectedConceptId, selectedMode |
| `authStore` | token, user — persisted to localStorage + cookie |
| `learningStore` | shared learning UI state |

### API Client (`lib/api.ts`)

Typed client organized by domain:
- `authApi` — register, login
- `workspaceApi` — list, create, getFull, getStatus, upload
- `learningApi` — story, quiz, microLessons, tutor
- `progressApi` — get, update

All calls inject the Bearer token from `authStore` automatically.

### Route Protection

Next.js middleware reads the `memarai-token` cookie and redirects unauthenticated requests to `/login`.

### Page Routes

```
/login                                          → Login page
/register                                       → Register page
/workspace                                      → Workspace list
/workspace/create                               → Create workspace + upload
/workspace/[id]                                 → Workspace detail (loads /full)
/workspace/[id]/concept/[conceptId]/modes       → Mode selection grid
/workspace/[id]/concept/[conceptId]/story       → Story mode
/workspace/[id]/concept/[conceptId]/quiz        → Quiz mode
/workspace/[id]/concept/[conceptId]/tutor       → Tutor mode
/workspace/[id]/concept/[conceptId]/micro-lessons → Micro-lessons mode
/workspace/[id]/concept/[conceptId]/mindmap     → Mindmap mode
```

---

## 10. Security

- Passwords hashed with bcrypt (never stored in plain text)
- JWT signed with `SECRET_KEY` from environment (HS256)
- All workspace and progress queries filter by `user_id` — no cross-user data leakage
- CORS restricted to known frontend origins
- File uploads restricted to `.pdf`, `.txt`, `.md`
- No secrets or tokens in logs

---

## 11. Known Gaps and Future Work

| Area | Current State | Recommended Next Step |
|---|---|---|
| DB migrations | `create_all()` on startup | Add Alembic migrations |
| Async ingestion | Synchronous upload processing | Move to background task queue |
| Rate limiting | Not implemented | Add per-user limits on AI endpoints |
| Containerization | No Dockerfiles | Add Dockerfiles + fix docker-compose |
| CI/CD | Not configured | Add GitHub Actions for lint + test + build |
| Analytics | Not implemented | Add per-user learning analytics dashboard |
| Multi-file workspaces | Single file per upload | Support multiple documents per workspace |
| Streaming tutor | Implemented but not wired in frontend | Wire SSE stream to TutorMode component |
