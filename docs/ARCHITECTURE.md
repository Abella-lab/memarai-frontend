# MemarAI — Architecture

This document describes the technical architecture of the MemarAI system in detail.

---

## High-Level Overview

```
Browser
  └── Next.js (port 3000)
        └── API calls with Bearer token
              └── FastAPI (port 8001)
                    ├── PostgreSQL (port 5432)   — users, workspaces, concepts, progress
                    ├── Chroma (in-process)       — concept embeddings
                    ├── Filesystem                — uploaded files, parsed chunks, graph JSON
                    └── Groq API (external)       — LLM content generation
```

---

## Backend

### Directory Structure

```
apps/api/app/
├── api/
│   ├── middleware/
│   │   └── error_handler.py        # global exception → structured JSON error
│   ├── routes/
│   │   ├── auth.py                 # register, login, /me
│   │   ├── workspace.py            # workspace CRUD
│   │   ├── ingestion.py            # file upload + processing pipeline
│   │   ├── learning.py             # story, quiz, micro-lessons, tutor
│   │   ├── progress.py             # read/write progress
│   │   └── search.py               # semantic search
│   └── router.py                   # mounts all routers under /api/v1
├── core/
│   ├── config.py                   # Settings (pydantic-settings, reads .env)
│   ├── database.py                 # SQLAlchemy engine + session factory
│   ├── dependencies.py             # db_session, current_user FastAPI deps
│   └── orm_models.py               # User, Workspace, Concept, ProgressRecord
├── db/
│   └── chroma_client.py            # Chroma upsert + search with custom embeddings
├── repositories/
│   ├── workspace_repo.py           # workspace DB queries
│   ├── concept_repo.py             # concept DB queries
│   └── progress_repo.py            # progress DB queries
├── services/
│   ├── auth_service.py             # register, login, JWT create/decode, bcrypt
│   ├── llm_service.py              # single LLM gateway (Groq via LangChain)
│   ├── parser_service.py           # LlamaIndex document parsing
│   ├── organizer_service.py        # LLM concept extraction → concepts.json
│   ├── graph_service.py            # NetworkX graph build → graph.json
│   ├── context_service.py          # Chroma retrieval for concept context
│   ├── workspace_service.py        # workspace business logic
│   ├── progress_service.py         # progress business logic
│   ├── vector_search_service.py    # semantic search business logic
│   ├── quiz_service.py             # quiz generation
│   ├── story_service.py            # story generation
│   ├── micro_lesson_service.py     # micro-lesson generation
│   ├── tutor_service.py            # tutor chat + streaming
│   ├── socratic_service.py         # Socratic question generation + evaluation
│   ├── challenge_service.py        # challenge MCQ generation + evaluation
│   └── explainer_service.py        # layered concept explanation
└── utils/
    ├── file_utils.py
    └── json_utils.py               # read_json / write_json helpers
```

### Request Lifecycle

```
HTTP Request
  → CORS middleware
  → Route handler
  → db_session dependency (opens DB session)
  → current_user dependency (validates JWT, loads User from DB)
  → Service layer (business logic)
  → Repository layer (DB queries)
  → Response
  → DB session commit/rollback + close
```

### LLM Service Architecture

All LLM calls go through `llm_service.py` which provides:
- A single `invoke_llm(system, user, history)` function
- Retry with exponential backoff (3 attempts, 0.6s base)
- JSON extraction from LLM responses (strips markdown fences)
- Mock fallback if Groq is unavailable
- Named aliases (`invoke_groq`, `invoke_gemini`) for backward compatibility

### Ingestion Pipeline

```
POST /workspace/{id}/upload
  1. Validate file type (.pdf, .txt, .md only)
  2. Set workspace.status = "processing"
  3. Write file to data/workspaces/{id}/files/{filename}
  4. parse_and_store() → LlamaIndex chunks → context.json
  5. organize_content() → Groq extracts curriculum → concepts.json + chapters.json
  6. build_and_save() → NetworkX graph → graph.json
  7. concept_repo.bulk_upsert() → PostgreSQL
  8. chroma_upsert() → Chroma (non-fatal if fails)
  9. Set workspace.status = "ready"
  10. Return concepts + graph in response
```

### Authentication Flow

```
POST /auth/register
  → validate email uniqueness
  → bcrypt.hashpw(password)
  → INSERT INTO users
  → jwt.encode({sub: user.id, exp: now + 7 days})
  → return {token, user}

Protected request
  → HTTPBearer extracts token from Authorization header
  → jwt.decode(token, SECRET_KEY)
  → SELECT user WHERE id = sub
  → inject User into route handler
```

---

## Frontend

### Directory Structure

```
apps/web/
├── app/                            # Next.js App Router
│   ├── layout.tsx                  # root layout (Navbar)
│   ├── page.tsx                    # redirects to /workspace
│   ├── login/page.tsx
│   ├── register/page.tsx
│   └── workspace/
│       ├── page.tsx                # workspace list
│       ├── create/page.tsx         # create + upload
│       └── [id]/
│           ├── page.tsx            # workspace detail (loads /full)
│           └── concept/[conceptId]/
│               ├── layout.tsx      # concept shell
│               ├── modes/page.tsx
│               ├── story/page.tsx
│               ├── quiz/page.tsx
│               ├── tutor/page.tsx
│               ├── micro-lessons/page.tsx
│               └── mindmap/page.tsx
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx           # sidebar + main content shell
│   │   ├── WorkspaceLayout.tsx     # workspace-level layout with upload
│   │   ├── Sidebar.tsx             # concept sidebar (real data)
│   │   ├── WorkspaceSidebar.tsx    # workspace list sidebar (real data)
│   │   └── Navbar.tsx              # top bar with user name + logout
│   ├── modes/
│   │   ├── QuizMode.tsx            # wired to useQuiz → /quiz API
│   │   ├── StoryMode.tsx           # wired to useStory → /story API
│   │   ├── TutorMode.tsx           # wired to useChat → /tutor API
│   │   ├── MicroLessonsMode.tsx    # wired to useMicroLessons → /micro-lessons API
│   │   └── MindmapMode.tsx         # wired to useMindmap → graph from store
│   ├── workspace/
│   │   └── ModeSelectionGrid.tsx   # 5 mode cards
│   └── learning/
│       ├── ChatInput.tsx
│       ├── ChatMessage.tsx
│       └── ConceptModeShell.tsx
├── hooks/
│   ├── useChat.ts                  # tutor chat state + API calls
│   ├── useQuiz.ts                  # quiz state + API calls + scoring
│   ├── useStory.ts                 # story state + API calls
│   ├── useMicroLessons.ts          # micro-lesson state + API calls
│   ├── useMindmap.ts               # graph nodes/edges from store
│   ├── useConcept.ts               # selected concept from store
│   └── useProgress.ts              # progress read/write
├── lib/
│   ├── api.ts                      # typed API client (authApi, workspaceApi, learningApi, progressApi)
│   └── constants.ts                # API_BASE_URL
├── store/
│   ├── workspaceStore.ts           # workspace, concepts, graph, progress, selectedConceptId, selectedMode
│   ├── authStore.ts                # token, user — persisted + cookie
│   └── learningStore.ts            # shared learning UI state
├── types/
│   └── api.ts                      # TypeScript types matching backend contract
└── middleware.ts                   # route protection (reads memarai-token cookie)
```

### State Flow

```
User logs in
  → authStore.setAuth(token, user)
  → cookie "memarai-token" set for middleware

User opens workspace /workspace/{id}
  → workspaceApi.getFull(id)
  → workspaceStore.setWorkspaceData(workspace, concepts, graph, progress)

User clicks concept in sidebar
  → workspaceStore.selectConcept(id)
  → router.push(/concept/{id}/modes)

User selects learning mode
  → workspaceStore.setMode(mode)
  → router.push(/workspace/{id})
  → WorkspaceLayout renders the active mode component

Mode component mounts
  → hook calls API (e.g. learningApi.quiz(workspaceId, conceptId))
  → renders real AI-generated content

User completes interaction
  → hook calls progressApi.update(workspaceId, conceptId, status, mode, score)
  → workspaceStore.setConceptStatus(conceptId, status)
  → sidebar dot color updates
```

### API Client Pattern

```typescript
// All calls inject token automatically
function authHeaders() {
  const token = getToken(); // reads from localStorage
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Organized by domain
export const learningApi = {
  quiz: (workspaceId, conceptId) =>
    post(`/workspace/${workspaceId}/quiz`, { concept_id: conceptId }),
  // ...
};
```

---

## Data Storage

### PostgreSQL (relational)
- Users, workspaces, concepts, progress records
- Workspace and progress queries always filter by `user_id`
- Schema created via `Base.metadata.create_all()` on startup

### Chroma (vector)
- One collection per workspace: `concepts_{workspace_id}`
- Custom SHA-256 based embeddings (128-dim)
- Used for context retrieval during learning mode generation
- Persists to `data/chroma/`

### Filesystem (JSON)
- `context.json` — raw text chunks from document
- `concepts.json` — extracted concept list
- `chapters.json` — chapter structure
- `graph.json` — knowledge graph nodes and edges
- `files/{filename}` — original uploaded document

---

## Security Model

| Concern | Implementation |
|---|---|
| Password storage | bcrypt hash, never plain text |
| Token signing | HS256 JWT with `SECRET_KEY` from env |
| Token validation | Every protected request, server-side |
| Data isolation | All DB queries filter by `user_id` |
| File validation | Extension whitelist before processing |
| CORS | Explicit origin whitelist, not `*` |
| Secrets | Environment variables only |
