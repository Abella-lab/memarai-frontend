# Section 1: Components and run commands

## What actually exists in this repo

- Frontend: Next.js + TypeScript in `apps/web`
- Backend API: FastAPI in `apps/api`
- Database: PostgreSQL is required by the FastAPI app
- Vector store: Chroma is embedded in the FastAPI process and persists to `data/chroma`
- External AI provider: Groq API is used by the content-generation services, but the code falls back to mock outputs if `GROQ_API_KEY` is missing
- Cache: no Redis or other cache service was detected
- NestJS / separate Node backend: not detected in this repo
- Separate Python microservice processes: not detected; the Python services are internal modules inside the FastAPI app, not standalone services

## Required ports

- Frontend web app: `3000`
- FastAPI backend: `8001`
- PostgreSQL: `5432`
- Chroma: no separate port; it runs in-process inside FastAPI

## Required environment variables

### Frontend (`apps/web`)

- `NEXT_PUBLIC_API_BASE_URL`
  - Expected value locally: `http://127.0.0.1:8001/api/v1`

Example `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8001/api/v1
```

### Backend (`apps/api`)

- `APP_NAME`
  - Optional; defaults to `MemarAI`
- `API_PREFIX`
  - Optional; defaults to `/api/v1`
- `CORS_ORIGINS`
  - Important for browser access; should explicitly include the frontend origin
- `DATABASE_URL`
  - Required for safe startup
  - Current default is `postgresql://postgres:postgres@localhost:5432/bookmind`
- `GROQ_API_KEY`
  - Optional for process startup, but required for non-mock AI generation
- `DATA_ROOT`
  - Optional; defaults to `<repo>/data/workspaces`

Example `apps/api/.env`:

```env
APP_NAME=MemarAI
API_PREFIX=/api/v1
CORS_ORIGINS=["http://127.0.0.1:3000","http://localhost:3000"]
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/bookmind
GROQ_API_KEY=your_groq_key_here
DATA_ROOT=/home/beklau-adane/MemarAI/data/workspaces
```

## Exact local startup commands

### 1. Start PostgreSQL first

If you do not already have Postgres running locally, the fastest safe option is:

```bash
docker run --name memarai-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=bookmind \
  -p 5432:5432 \
  -d postgres:16
```

### 2. Start the FastAPI backend

```bash
cd /home/beklau-adane/MemarAI/apps/api
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python run.py
```

Current backend bind address and port:

- Host: `127.0.0.1`
- Port: `8001`

### 3. Start the Next.js frontend

```bash
cd /home/beklau-adane/MemarAI/apps/web
npm install
npm run dev
```

Current frontend bind address and port:

- Host: Next.js default local dev host
- Port: `3000`

## Correct startup order

1. PostgreSQL
2. FastAPI backend
3. Next.js frontend

## Important note about Docker Compose

Do not rely on the current `docker-compose.yml` for safe execution.

Reasons:

- there are no Dockerfiles in `apps/api` or `apps/web`
- both services mount the repo root into `/app`
- the API service runs `python run.py` from `/app`, but `run.py` is actually in `/app/apps/api/run.py`
- the web service runs `npm run dev` from `/app`, but `package.json` is actually in `/app/apps/web/package.json`
- there is no PostgreSQL service defined


# Section 2: Detected issues with severity

## Critical

### 1. Frontend is not integrated with the backend at all

Evidence:

- the frontend builds successfully while using mock data and local state
- pages resolve workspace/concept data from `apps/web/lib/mock-data.ts`
- chat uses mock replies in `apps/web/hooks/useChat.ts`
- workspace creation uses localStorage in `apps/web/hooks/useWorkspaceCatalog.ts`
- the shared API helper exists in `apps/web/lib/api.ts`, but it is not actually used by the UI flow

Impact:

- the UI can appear healthy even when the API is down
- no real end-to-end frontend/backend verification is possible today
- backend-created workspaces, concepts, progress, and learning responses are not what the UI renders

Actionable fix:

- replace mock-data reads with real API calls for workspace list, workspace detail, graph, progress, story, quiz, micro-lessons, and tutor
- use `NEXT_PUBLIC_API_BASE_URL` everywhere data is fetched
- keep mock mode only behind an explicit feature flag

### 2. `docker-compose.yml` cannot safely start the project

Impact:

- current compose setup will fail to start the API and web services correctly
- even if pathing were fixed, PostgreSQL is still missing from the stack

Actionable fix:

- add real Dockerfiles for `apps/api` and `apps/web`
- set each service `working_dir` to the actual app directory
- add a `db` service
- add health checks and `depends_on`

### 3. Backend startup destroys database tables on every launch

Evidence:

- `init_db()` calls `Base.metadata.drop_all()` and then `create_all()`

Impact:

- every backend restart wipes relational data
- unsafe for staging and dangerous even for local integration testing

Actionable fix:

- remove `drop_all()` from normal startup
- use Alembic migrations for schema changes
- only create tables if they do not exist

### 4. PostgreSQL is required, but no DB service or bootstrap script is provided

Impact:

- backend startup depends on a Postgres instance that the repo does not provision
- new developers will hit connection errors immediately

Actionable fix:

- add PostgreSQL to Docker Compose
- add a root setup script or Make target that starts DB before the API

### 5. FastAPI import fails unless `langchain_groq` is installed

Observed error:

- `ModuleNotFoundError: No module named 'langchain_groq'`

Impact:

- backend cannot start in a clean environment until Python dependencies are installed correctly

Actionable fix:

- keep `langchain-groq` in requirements
- pin it to a tested version
- add a startup check that fails with a clear dependency message

### 6. The backend is not safe for staging as currently launched

Evidence:

- `python run.py` uses `reload=True`
- `run.py` binds to `127.0.0.1`, not `0.0.0.0`

Impact:

- not container-friendly
- not reachable from other hosts or containers
- not appropriate for staging

Actionable fix:

- use `uvicorn app.main:app --host 0.0.0.0 --port 8001`
- disable reload outside local development

## Moderate

### 7. Workspace creation contract is mismatched

Mismatch:

- backend requires `POST /api/v1/workspace` with JSON containing `name` and `subject`
- frontend create flow only captures `name` and a file, then writes to localStorage

Impact:

- even after wiring the UI to the API, current frontend form cannot satisfy the backend contract

Actionable fix:

- add a `subject` field to the frontend creation form
- create the workspace first, then upload the file to `/api/v1/workspace/{workspace_id}/upload`

### 8. Upload and file model are mismatched

Mismatch:

- project description says one or more learning documents
- backend upload endpoint accepts one `file`
- frontend workspace layout allows multi-file selection
- backend saves uploads as `textbook.pdf`, overwriting prior files on disk

Impact:

- multiple uploads are not preserved correctly
- `file_count` can increase while the stored file is overwritten

Actionable fix:

- support multiple files explicitly, or restrict the UI to one file consistently
- store original filenames or generated unique names instead of always using `textbook.pdf`

### 9. Frontend accepted file types do not match backend parsing assumptions

Mismatch:

- frontend accepts `.pdf`, `.txt`, `.md`, `.docx`
- backend ingestion flow is centered on PDF/text extraction
- binary `.docx` files are especially likely to break the fallback text decode path

Impact:

- uploads can appear allowed in the UI but fail or produce poor results server-side

Actionable fix:

- either restrict the UI to formats the backend truly supports today
- or add tested parsers for all advertised types

### 10. Ingestion error handling hides failures

Evidence:

- the upload route catches all exceptions and returns `{"status":"error"}` without an HTTP error status

Impact:

- callers may treat failed ingestion as a successful HTTP request
- debugging becomes harder

Actionable fix:

- raise `HTTPException` with 4xx/5xx status codes on failure
- include structured error details

### 11. Upload response does not return the actual graph it just generated

Evidence:

- the upload route returns `"graph": {"nodes": [], "edges": []}` even after `build_and_save(...)`

Impact:

- API response is misleading
- a frontend wired to this response would not receive the generated graph

Actionable fix:

- return the actual graph object from `build_and_save(...)` or from `get_graph(...)`

### 12. Auth shape exists in the frontend, but the backend has no matching auth flow

Evidence:

- frontend has `authStore` with token/user persistence
- backend has no auth routes, no token validation, and no protected route handling

Impact:

- future auth integration will be inconsistent unless the contract is defined now

Actionable fix:

- either remove unused auth state for now
- or define and implement a real auth contract end-to-end

### 13. CORS is too loose for production and risky if credentials are later used

Evidence:

- backend defaults to `cors_origins=["*"]`
- `allow_credentials=True`

Impact:

- bad security posture for staging/production
- easy to misconfigure browser credentialed requests

Actionable fix:

- explicitly whitelist known frontend origins
- use environment-specific CORS settings

## Minor

### 14. Tutor history is computed but not used in the non-streaming tutor response

Impact:

- multi-turn tutoring will not behave as expected once the frontend is wired

Actionable fix:

- pass conversation history into the LLM call

### 15. There are route/module leftovers that can confuse maintainers

Evidence:

- extra route files such as `apps/api/app/api/routes/concepts.py` and `story.py` exist but are not part of the active router

Impact:

- increases ambiguity about the real API surface

Actionable fix:

- remove dead routes or wire them intentionally

### 16. Frontend lint warning exists

Observed:

- unused `Sparkles` import in `apps/web/components/layout/WorkspaceSidebar.tsx`

Impact:

- low-risk, but indicates cleanup debt

Actionable fix:

- remove the unused import


# Section 3: Recommended actions/fixes

## Immediate priority order

### Critical first

1. Stop data loss
- remove `drop_all()` from backend startup
- add Alembic migrations

2. Make local infrastructure explicit
- provide PostgreSQL via Docker Compose or a setup script
- document required env vars in checked-in examples such as `apps/api/.env.example` and `apps/web/.env.local.example`

3. Fix backend startup/runtime packaging
- pin `langchain-groq`
- add a tested Python version policy
- add a tested Node version policy

4. Fix containerization
- add Dockerfiles
- correct service working directories
- add `db` service
- bind API to `0.0.0.0` in container/staging mode

5. Replace frontend mocks with real API integration
- workspace list: `GET /api/v1/workspace`
- workspace create: `POST /api/v1/workspace`
- workspace detail/full graph/progress: `GET /api/v1/workspace/{workspace_id}/full`
- upload: `POST /api/v1/workspace/{workspace_id}/upload`
- story/quiz/micro-lessons/tutor: corresponding `POST` endpoints

### Moderate next

6. Align the creation/upload flow
- collect `subject`
- create workspace first
- upload file second
- poll `/status` until ready

7. Align file support
- choose either single-file or multi-file support
- make UI, API, storage, and docs agree

8. Fix API response shapes
- return the generated graph on upload
- return proper HTTP error codes on ingestion failure

9. Decide on auth now
- remove placeholder auth state or implement the server side

## Version consistency recommendations

- add `.nvmrc` or Volta config for Node
- add `.python-version` or `runtime.txt` for Python
- pin `langchain-groq` and any other currently floating Python dependency
- consider replacing `requirements.txt` with a lockable workflow such as `pip-tools` or Poetry if the team wants repeatable Python environments

## Modularization recommendations

- create a typed API client layer in `apps/web/lib/api`
- move shared request/response contracts into `packages/types`
- generate OpenAPI types from FastAPI or hand-maintain a single contract package
- keep mock data only in test/storybook/dev fixtures, not in the main app data path


# Section 4: Step-by-step integration plan

## Local integration plan

### Phase 1: Bring up the backend safely

1. Start PostgreSQL on `5432`
2. Configure `apps/api/.env`
3. Create a Python virtual environment
4. Install backend dependencies
5. Start the API on `8001`

Verification:

```bash
curl http://127.0.0.1:8001/health
```

Expected result:

```json
{"status":"ok","service":"MemarAI"}
```

### Phase 2: Verify database-backed API flows before the frontend

1. Create a workspace

```bash
curl -X POST http://127.0.0.1:8001/api/v1/workspace \
  -H 'Content-Type: application/json' \
  -d '{"name":"Physics Workspace","subject":"Physics"}'
```

2. Save the returned `workspace.id`

3. Upload a file

```bash
curl -X POST http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/upload \
  -F "file=@/absolute/path/to/sample.pdf"
```

4. Verify workspace status

```bash
curl http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/status
```

5. Verify full workspace payload

```bash
curl http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/full
```

Quick checks:

- `workspace.status` should become `ready`
- `concepts` should be non-empty
- `graph.nodes` should be non-empty after successful ingestion

6. Verify search

```bash
curl "http://127.0.0.1:8001/api/v1/search?q=motion&workspace_id=<workspace_id>&limit=5"
```

7. Verify learning endpoints

```bash
curl -X POST http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/story \
  -H 'Content-Type: application/json' \
  -d '{"concept_id":"<concept_id>"}'
```

```bash
curl -X POST http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/quiz \
  -H 'Content-Type: application/json' \
  -d '{"concept_id":"<concept_id>"}'
```

```bash
curl -X POST http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/micro-lessons \
  -H 'Content-Type: application/json' \
  -d '{"concept_id":"<concept_id>"}'
```

```bash
curl -X POST http://127.0.0.1:8001/api/v1/workspace/<workspace_id>/tutor \
  -H 'Content-Type: application/json' \
  -d '{"concept_id":"<concept_id>","message":"Explain this simply","history":[]}'
```

### Phase 3: Bring up the frontend

1. Set `apps/web/.env.local`
2. Start Next.js on `3000`
3. Open `http://127.0.0.1:3000`

Current limitation:

- the frontend will start, but it will not reflect the real backend state until the mock data flow is replaced

## Staging integration plan

Do not promote the current backend to staging until the critical issues are fixed.

Minimum safe staging order:

1. Deploy PostgreSQL
2. Run database migrations
3. Deploy FastAPI with `uvicorn app.main:app --host 0.0.0.0 --port 8001`
4. Verify `/health`
5. Verify create workspace, upload, full payload, search, and tutor endpoints
6. Build frontend with production API URL
7. Start frontend with `npm run build && npm run start`
8. Run browser-based smoke tests against real API data

## Quick connectivity checklist

### API

- `/health` returns `200`
- `/api/v1/workspace` can create and list workspaces
- `/api/v1/workspace/{id}/full` returns workspace, concepts, graph, and progress

### Database

- API can start without connection errors
- workspace creation persists across API restarts after the `drop_all()` issue is removed

### Chroma / vector search

- upload completes
- `/api/v1/search` returns concept hits for the workspace

### LLM provider

- with `GROQ_API_KEY` set, story/quiz/tutor responses should be non-mock
- without it, confirm the fallback behavior is acceptable for dev only


# Section 5: Optional enhancements/best practices

- Add `apps/api/.env.example` and `apps/web/.env.local.example`
- Add a root `Makefile` or `justfile` with `db-up`, `api-dev`, `web-dev`, and `smoke-test`
- Generate frontend types from the FastAPI OpenAPI schema
- Add contract tests for each API route used by the frontend
- Add Playwright or Cypress smoke tests that create a workspace, upload a file, and verify generated learning content
- Add health checks for database connectivity, not just process liveness
- Add structured logging around upload, ingestion, graph generation, and LLM calls
- Split dev and staging settings so reload, permissive CORS, and fallback mock behavior never leak into staging
