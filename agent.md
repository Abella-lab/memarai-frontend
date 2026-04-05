# MemarAI — Developer Guide for AI Coding Agents

## Project Context

MemarAI is a full-stack AI learning platform. The system is fully operational. When making changes, always read the existing code before modifying it.

## Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Zustand, React Flow
- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, LangChain, Groq
- **Auth:** JWT (python-jose), bcrypt

## Key Principles

- All workspace and progress data is scoped to the authenticated user via `user_id`
- The frontend API client is in `apps/web/lib/api.ts` — use it, do not fetch directly
- All backend types are mirrored in `apps/web/types/api.ts` — keep them in sync
- The Zustand `workspaceStore` is the single source of truth for workspace state in the frontend
- LLM calls go through `apps/api/app/services/llm_service.py` — do not call Groq directly from routes
- All routes require `current_user` dependency except `/auth/register`, `/auth/login`, `/health`

## Adding a New Learning Mode

**Backend:**
1. Create `apps/api/app/services/{mode}_service.py`
2. Add route in `apps/api/app/api/routes/learning.py`
3. Add to `learningApi` in `apps/web/lib/api.ts`
4. Add response type to `apps/web/types/api.ts`

**Frontend:**
1. Create `apps/web/hooks/use{Mode}.ts` — fetch on mount, update progress on completion
2. Create `apps/web/components/modes/{Mode}Mode.tsx` — use the hook
3. Add route page `apps/web/app/workspace/[id]/concept/[conceptId]/{mode}/page.tsx`
4. Add to `ModeSelectionGrid` and `WorkspaceLayout` switch

## File Conventions

- Backend services: pure functions, no FastAPI imports
- Backend routes: thin — validate, call service, return
- Frontend hooks: one hook per mode, handles loading/error/data states
- Frontend components: under 150 lines, extract logic to hooks

## Environment

- Backend `.env` is at `apps/api/.env`
- Frontend `.env.local` is at `apps/web/.env.local`
- Never commit either file
- See `.env.example` and `.env.local.example` for required variables

## Running Locally

```bash
# 1. PostgreSQL must be running on port 5432 with memarai_db created

# 2. Backend
cd apps/api
python run.py

# 3. Frontend
cd apps/web
npm run dev
```
