# MemarAI

An AI-powered adaptive learning platform that transforms textbooks and study documents into structured, interactive learning experiences. Upload a PDF, get a full concept graph, and learn through five distinct AI-driven modes — all scoped to your personal account.

---

## Features

- **Document ingestion** — Upload a PDF, TXT, or MD file and the system extracts chapters, concepts, prerequisites, and keywords automatically
- **Knowledge graph** — Concepts are organized into a dependency graph rendered as an interactive mindmap
- **Five learning modes** per concept:
  - **Tutor** — Chat with an AI tutor grounded in your textbook content, with citations and follow-up suggestions
  - **Story** — Learn through a vivid real-world scenario with embedded questions
  - **Quiz** — Mixed question types (single choice, multiple choice, short answer) with instant feedback
  - **Micro-lessons** — Bite-sized lessons ordered foundational to advanced, plus flashcards
  - **Mindmap** — Visual concept dependency graph with progress indicators
- **Progress tracking** — Per-concept status (not started / in progress / mastered) persisted per user
- **User accounts** — JWT-based authentication; every workspace and progress record is scoped to the authenticated user
- **Vector search** — Semantic search across all concepts in a workspace via Chroma

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Zustand, React Flow |
| Backend | FastAPI, SQLAlchemy, PostgreSQL, Alembic |
| AI | Groq (Llama 3.3 70B) via LangChain |
| Vector store | Chroma (embedded, persistent) |
| Document parsing | LlamaIndex |
| Auth | JWT (python-jose), bcrypt |

---

## Project Structure

```
MemarAI/
├── apps/
│   ├── api/                        # FastAPI backend
│   │   ├── app/
│   │   │   ├── api/routes/         # auth, workspace, ingestion, learning, progress, search
│   │   │   ├── core/               # config, database, ORM models, dependencies
│   │   │   ├── repositories/       # workspace, concept, progress DB access
│   │   │   ├── services/           # auth, LLM, ingestion, learning modes, graph, progress
│   │   │   └── utils/
│   │   ├── .env                    # local environment (not committed)
│   │   ├── requirements.txt
│   │   └── run.py
│   └── web/                        # Next.js frontend
│       ├── app/                    # App Router pages
│       ├── components/             # layout, learning, modes, workspace, ui
│       ├── hooks/                  # useChat, useQuiz, useStory, useMicroLessons, useMindmap
│       ├── lib/                    # api.ts (typed API client), constants
│       ├── store/                  # workspaceStore, authStore, learningStore
│       └── types/                  # api.ts (shared contract types)
├── data/
│   └── workspaces/{workspace_id}/  # per-workspace file storage
│       ├── files/                  # uploaded documents
│       ├── context.json            # parsed text chunks
│       ├── concepts.json           # extracted concepts
│       ├── graph.json              # knowledge graph
│       └── chapters.json           # chapter structure
├── docs/                           # architecture and planning docs
└── docker-compose.yml
```

---

## Prerequisites

- Python 3.10+ (tested on 3.13 via Anaconda)
- Node.js 18+
- PostgreSQL 16+
- A [Groq API key](https://console.groq.com)

---

## Local Setup

### 1. PostgreSQL

Start PostgreSQL and create the database:

```bash
# If using Docker
docker run --name memarai-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=memarai_db \
  -p 5432:5432 -d postgres:16

# Or if PostgreSQL is already installed locally
psql -U postgres -h 127.0.0.1 -c "CREATE DATABASE memarai_db;"
```

### 2. Backend

```bash
cd apps/api

# Copy and fill in the env file
cp .env.example .env
# Edit .env — set GROQ_API_KEY and DATABASE_URL

# Install dependencies
pip install -r requirements.txt

# Start the API (tables are created automatically on first run)
python run.py
```

The API will be available at `http://127.0.0.1:8001`.  
Interactive docs: `http://127.0.0.1:8001/docs`

### 3. Frontend

```bash
cd apps/web

# Copy and fill in the env file
cp .env.local.example .env.local

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:3000`.

### Startup order

1. PostgreSQL
2. FastAPI backend
3. Next.js frontend

---

## Environment Variables

### Backend — `apps/api/.env`

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `GROQ_API_KEY` | Yes | Groq API key for LLM calls |
| `SECRET_KEY` | Yes | Random string for JWT signing |
| `DATA_ROOT` | No | Path to workspace file storage (default: `data/workspaces`) |
| `CORS_ORIGINS` | No | Allowed frontend origins (default: localhost:3000) |
| `API_HOST` | No | Bind host (default: `0.0.0.0`) |
| `API_PORT` | No | Bind port (default: `8001`) |
| `API_RELOAD` | No | Hot reload in dev (default: `true`) |

### Frontend — `apps/web/.env.local`

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Yes | Backend API base URL (default: `http://127.0.0.1:8001/api/v1`) |

---

## API Overview

All endpoints are under `/api/v1`. Protected endpoints require `Authorization: Bearer <token>`.

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create account, returns JWT |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/auth/me` | Get current user profile |

### Workspaces
| Method | Path | Description |
|---|---|---|
| POST | `/workspace` | Create workspace |
| GET | `/workspace` | List user's workspaces |
| GET | `/workspace/{id}/full` | Full bootstrap payload (workspace + concepts + graph + progress) |
| GET | `/workspace/{id}/status` | Upload processing status |
| POST | `/workspace/{id}/upload` | Upload document (PDF, TXT, MD) |

### Learning
| Method | Path | Description |
|---|---|---|
| POST | `/workspace/{id}/quiz` | Generate quiz for a concept |
| POST | `/workspace/{id}/story` | Generate story scenario for a concept |
| POST | `/workspace/{id}/micro-lessons` | Generate micro-lessons + flashcards |
| POST | `/workspace/{id}/tutor` | Tutor chat response |
| POST | `/workspace/{id}/tutor/stream` | Streaming tutor response (SSE) |

### Progress
| Method | Path | Description |
|---|---|---|
| GET | `/workspace/{id}/progress` | Get all concept progress |
| POST | `/workspace/{id}/progress` | Update concept progress |

### Other
| Method | Path | Description |
|---|---|---|
| GET | `/workspace/{id}/graph` | Knowledge graph nodes and edges |
| GET | `/workspace/{id}/learning-path` | Recommended concept order |
| GET | `/search` | Semantic concept search |
| GET | `/health` | Health check |

---

## How It Works

```
User uploads document
  → Backend parses text into chunks (LlamaIndex)
  → Groq LLM extracts chapters, concepts, prerequisites, keywords
  → NetworkX builds a dependency graph
  → Concepts and graph saved to PostgreSQL + file storage
  → Chroma indexes concept embeddings for semantic search

User selects a concept and learning mode
  → Frontend calls the relevant endpoint
  → Groq generates mode-specific content grounded in the textbook
  → User interacts with the content
  → Progress is saved per user per concept
```

---

## Development Notes

- The database schema is created automatically on first startup via `Base.metadata.create_all()`
- For schema changes in production, use Alembic migrations
- All workspace data and progress is isolated per authenticated user
- The Chroma vector store persists to `data/chroma/`
- LLM calls fall back to a mock response if the Groq API key is missing or the call fails

---

## License

MIT
