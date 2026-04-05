# MemarAI — Refactor Summary

This document records the major refactoring decisions made during the project.

---

## Frontend — Mock Data Removal (Completed)

**Problem:** The entire frontend was running on mock data. No real API calls were made for workspace listing, concept loading, or any learning mode. Progress was stored only in Zustand memory.

**What was replaced:**

| Before | After |
|---|---|
| `mock-data.ts` for workspace/concept data | Real API calls via `workspaceApi`, `learningApi` |
| `mockGraphService` for graph data | Real graph from `workspaceStore` |
| `useWorkspaceCatalog` with localStorage | `WorkspaceSidebar` calls `GET /workspace` |
| `create/page.tsx` writing to localStorage | Calls `POST /workspace` → `POST /upload` → polls `/status` |
| `useChat` returning hardcoded mock reply | Calls `POST /tutor` with real conversation history |
| `useQuiz` scoring against mock `correctAnswer` | Calls `POST /quiz`, scores against `answer_key` from API |
| `useStory` reading from `learningStore` | Calls `POST /story` |
| `useMicroLessons` reading mock lessons | Calls `POST /micro-lessons` |
| `useMindmap` reading mock graph | Reads real graph from `workspaceStore` |
| `useProgress` cycling local Zustand state | Calls `POST /progress` on every state change |
| `workspace/[id]/page.tsx` using `getWorkspaceById()` | Calls `GET /workspace/{id}/full` |
| `concept/[conceptId]/layout.tsx` using `getConceptByIds()` | Reads from `workspaceStore` |

---

## Backend — Critical Bug Fixes (Completed)

| Bug | Fix |
|---|---|
| `drop_all()` on every startup wiped all data | Removed — now `create_all()` only |
| Upload returned empty graph `{"nodes":[],"edges":[]}` | Returns actual generated graph |
| Ingestion errors returned HTTP 200 | Now raises `HTTPException` with 500 |
| Every upload overwrote `textbook.pdf` | Stores original filename |
| CORS allowed `["*"]` | Restricted to `localhost:3000` |
| `run.py` bound to `127.0.0.1` | Now reads `API_HOST` from env, defaults to `0.0.0.0` |
| `passlib` bcrypt incompatible with Python 3.13 | Replaced with direct `bcrypt` library |
| Frontend create form missing `subject` field | Added `subject` field, full API flow |
| Frontend accepted `.docx` but backend couldn't parse it | Restricted to `.pdf`, `.txt`, `.md` |

---

## Auth System — Added (Completed)

The system had no authentication. All data was shared under a hardcoded `demo_user`.

**What was built:**
- `User` ORM model with bcrypt-hashed passwords
- `POST /auth/register` and `POST /auth/login` returning JWT
- `current_user` FastAPI dependency validating Bearer token on every protected route
- `Workspace.user_id` FK — all workspace queries filter by authenticated user
- `ProgressRecord.user_id` — progress is per-user
- Frontend login and register pages
- `authStore` with localStorage persistence + cookie for middleware
- Next.js middleware redirecting unauthenticated requests to `/login`
- Navbar showing real user name and logout button

---

## State Management — Simplified (Completed)

**Before:** `workspaceStore` held mock graph types (`WorkspaceGraph`, `MockGraphNode`) from `mockGraphService`. Multiple stores had overlapping responsibilities.

**After:** `workspaceStore` holds real API types (`WorkspaceSummary`, `Concept[]`, `Graph`, `ProgressMap`). Single source of truth. All mode hooks read from this store.
