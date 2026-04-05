# MemarAI — Requirements Baseline

This document tracks the original requirements against the current implementation state.

---

## Core Requirements

### Authentication and User Management

| Requirement | Status | Implementation |
|---|---|---|
| User registration with email and password | ✅ | `POST /auth/register` — bcrypt hashing, JWT returned |
| User login | ✅ | `POST /auth/login` |
| Current user profile | ✅ | `GET /auth/me` |
| JWT token validation on protected routes | ✅ | `current_user` FastAPI dependency |
| Frontend route protection | ✅ | Next.js middleware reads cookie |
| Per-user data isolation | ✅ | All queries filter by `user_id` |

### Workspace Management

| Requirement | Status | Implementation |
|---|---|---|
| Create workspace with name and subject | ✅ | `POST /workspace` |
| List workspaces scoped to authenticated user | ✅ | `GET /workspace` |
| Workspace status lifecycle (empty → processing → ready → error) | ✅ | Updated during upload pipeline |
| Full workspace bootstrap payload | ✅ | `GET /workspace/{id}/full` |

### Document Ingestion

| Requirement | Status | Implementation |
|---|---|---|
| Upload PDF, TXT, MD documents | ✅ | `POST /workspace/{id}/upload` |
| Parse document into text chunks | ✅ | LlamaIndex `SimpleDirectoryReader` + `SentenceSplitter` |
| Extract chapters, concepts, descriptions, prerequisites, keywords | ✅ | Groq LLM via `organizer_service` |
| Build knowledge dependency graph | ✅ | NetworkX directed graph → `graph.json` |
| Index concepts in vector store | ✅ | Chroma with custom embeddings |
| Return real graph on upload response | ✅ | Fixed — was returning empty graph |
| Proper HTTP error codes on ingestion failure | ✅ | Fixed — was returning 200 on error |

### Knowledge Graph

| Requirement | Status | Implementation |
|---|---|---|
| Graph nodes represent concepts | ✅ | Node ID = concept ID |
| Graph edges represent prerequisite relationships | ✅ | Directed edges with type and label |
| Stable node positions for React Flow rendering | ✅ | Circular layout via `_layout_positions` |
| Progress reflected on graph nodes | ✅ | `get_graph` merges progress_map |
| Interactive mindmap in frontend | ✅ | React Flow with real graph data |

### Learning Modes

| Requirement | Status | Implementation |
|---|---|---|
| Quiz mode — mixed question types | ✅ | Single, multiple, short answer with answer keys |
| Story mode — real-world scenario | ✅ | Vivid scenario + embedded questions |
| Micro-lessons — bite-sized content | ✅ | 2–4 lessons + 3–5 flashcards |
| Tutor mode — contextual chat | ✅ | Real AI replies with citations and follow-ups |
| Tutor streaming (SSE) | ✅ | Implemented in backend, not yet wired in frontend |
| Mindmap mode — visual graph | ✅ | React Flow with real graph from API |
| Socratic questioning | ✅ | Depth-escalating questions (definition → synthesis) |
| Challenge MCQ | ✅ | Misconception-based distractors |
| Explainer — layered explanation | ✅ | Definition → analogy → formula → example → misconceptions |

### Progress Tracking

| Requirement | Status | Implementation |
|---|---|---|
| Per-concept status (not-started / in-progress / mastered) | ✅ | `progress_records` table |
| Score tracking (0.0 – 1.0) | ✅ | Stored per concept |
| Last mode used | ✅ | Stored per concept |
| Progress updated on mode interaction | ✅ | All mode hooks call `progressApi.update` |
| Progress isolated per user | ✅ | `user_id` filter in all progress queries |

### Semantic Search

| Requirement | Status | Implementation |
|---|---|---|
| Search concepts by natural language query | ✅ | `GET /search?q=&workspace_id=` |
| Results scoped to workspace | ✅ | Chroma collection per workspace |
| Relevance scoring | ✅ | Cosine similarity via custom embeddings |

### Frontend

| Requirement | Status | Implementation |
|---|---|---|
| Login and register pages | ✅ | `/login`, `/register` |
| Workspace list from real API | ✅ | `WorkspaceSidebar` calls `GET /workspace` |
| Create workspace with subject field | ✅ | Fixed — was missing subject, used localStorage |
| Upload with status polling | ✅ | Polls `/status` until ready |
| Concept sidebar from real data | ✅ | Grouped by chapter from store |
| Mode selection grid | ✅ | 5 mode cards with routing |
| All modes wired to real API | ✅ | No mock data in production paths |
| Real user name in navbar | ✅ | From `authStore` |
| Logout | ✅ | Clears token + cookie, redirects to `/login` |

---

## Non-Functional Requirements

| Requirement | Status | Notes |
|---|---|---|
| Data does not wipe on restart | ✅ Fixed | Removed `drop_all()` from startup |
| CORS restricted to known origins | ✅ Fixed | Was `["*"]`, now `localhost:3000` only |
| Passwords never stored in plain text | ✅ | bcrypt hashing |
| No cross-user data leakage | ✅ | All queries filter by `user_id` |
| Structured error responses | ✅ | `{"error": {"code", "message"}}` format |
| File type validation on upload | ✅ Fixed | Restricted to `.pdf`, `.txt`, `.md` |
| Original filename preserved on upload | ✅ Fixed | Was always overwriting as `textbook.pdf` |

---

## Open Requirements (Not Yet Implemented)

| Requirement | Priority | Notes |
|---|---|---|
| Alembic database migrations | High | Currently using `create_all()` |
| Async ingestion pipeline | High | Upload blocks the request thread |
| Rate limiting on AI endpoints | Medium | No per-user limits currently |
| Dockerfiles and fixed docker-compose | Medium | Current compose is broken |
| CI/CD pipeline | Medium | No automated testing or deployment |
| Analytics dashboard | Medium | No usage metrics exposed to users |
| Streaming tutor in frontend | Low | Backend SSE works, frontend not wired |
| Multi-file workspace support | Low | One file per upload, overwrites on re-upload |
| Structured logging | Low | Basic uvicorn logs only |

---

## Correctness Invariants

These properties must hold at all times:

1. A user can only access workspaces they created
2. Concept IDs are stable after ingestion completes — they never change for the same workspace+title combination
3. Graph node IDs exactly match concept IDs
4. Progress records are always scoped to a specific user and concept
5. A higher quiz score never decreases a concept's mastery status
6. Workspace status transitions are monotonic: `empty → processing → ready` (or `error`)
7. JWT tokens are validated on every protected request — no cached auth state on the server
8. Uploaded files are validated before processing — unsupported types are rejected with 400
9. LLM failures never return unhandled 500 errors — all services have fallback responses
10. Chroma indexing failures are non-fatal — ingestion completes even if vector indexing fails
