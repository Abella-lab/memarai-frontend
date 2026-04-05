# MemarAI Frontend Backend Contract

## 1. System Overview

MemarAI is a workspace-based AI learning system. A user creates a workspace, uploads one or more learning documents such as textbooks or notes, and the backend transforms those materials into structured learning assets the frontend can render and interact with.

The backend stack is expected to use:

- FastAPI for HTTP APIs
- LlamaIndex for document ingestion and retrieval orchestration
- Gemini for structured generation
- Chroma for vector storage and retrieval

The frontend stack is expected to use:

- Next.js App Router
- TypeScript
- Zustand
- React Flow

The workspace is the isolation boundary for all data and interactions. Every concept, graph edge, story, quiz, tutor exchange, and progress update belongs to exactly one workspace.

Primary frontend surfaces:

- Workspace list
- Workspace upload and empty state
- Concept sidebar
- Mindmap
- Learning modes:
  - Story
  - Quiz
  - Tutor
  - Micro-lessons

## 2. Core Data Models

All structured responses must be valid JSON. Field names are stable contract fields and must not change without versioning.

### 2.1 Workspace

```json
{
  "id": "string",
  "name": "string",
  "created_at": "2026-04-04T12:00:00Z",
  "updated_at": "2026-04-04T12:10:00Z",
  "subject": "string",
  "file_count": 1,
  "status": "empty | processing | ready | error"
}
```

Rules:

- `id` must be globally unique and stable.
- `status` is required for frontend loading and retry UX.

### 2.2 Concept

```json
{
  "id": "string",
  "name": "string",
  "chapter": "string",
  "description": "string",
  "summary": "string",
  "prerequisites": ["concept_id_1", "concept_id_2"],
  "keywords": ["string"],
  "status": "not-started | in-progress | mastered"
}
```

Rules:

- `id` must be stable across all workspace reads after ingestion completes.
- `chapter` must be human-readable.
- `prerequisites` must reference valid concept IDs in the same workspace.

### 2.3 Graph

```json
{
  "nodes": [
    {
      "id": "string",
      "label": "string",
      "chapter": "string",
      "description": "string",
      "progress": "not-started | in-progress | mastered",
      "position": {
        "x": 120,
        "y": 300
      }
    }
  ],
  "edges": [
    {
      "id": "string",
      "source": "concept_id",
      "target": "concept_id",
      "type": "prerequisite | related | example-of",
      "label": "string"
    }
  ]
}
```

Rules:

- `nodes[].id` must match concept IDs exactly.
- `edges` must only reference node IDs present in `nodes`.
- `progress` must reflect current workspace progress.
- `position` is optional but recommended for stable React Flow rendering.

### 2.4 Progress

```json
{
  "workspace_id": "string",
  "updated_at": "2026-04-04T12:20:00Z",
  "concepts": {
    "concept_id_1": {
      "status": "not-started | in-progress | mastered",
      "last_mode": "story | tutor | quiz | micro-lessons | mindmap",
      "score": 0.8,
      "updated_at": "2026-04-04T12:20:00Z"
    }
  }
}
```

Rules:

- `concepts` is keyed by concept ID.
- `score` is optional but recommended for quiz-derived progress.

### 2.5 Story Response

```json
{
  "workspace_id": "string",
  "concept_id": "string",
  "mode": "story",
  "scenario": "string",
  "questions": [
    {
      "id": "string",
      "type": "short-answer | multiple-choice",
      "prompt": "string",
      "options": ["string"]
    }
  ]
}
```

Rules:

- `questions[].options` is required only for `multiple-choice`.
- Story output must be fully structured and not embedded in markdown.

### 2.6 Quiz Response

```json
{
  "workspace_id": "string",
  "concept_id": "string",
  "mode": "quiz",
  "difficulty": "easy | medium | hard",
  "questions": [
    {
      "id": "string",
      "type": "single | multiple | short",
      "prompt": "string",
      "options": ["string"],
      "answer_key": ["string"],
      "explanation": "string"
    }
  ]
}
```

Rules:

- `answer_key` must always be an array for consistency.
- `options` is required for `single` and `multiple`, omitted for `short`.

### 2.7 Micro-Lessons Response

```json
{
  "workspace_id": "string",
  "concept_id": "string",
  "mode": "micro-lessons",
  "difficulty": "easy | medium | hard",
  "lessons": [
    {
      "id": "string",
      "title": "string",
      "content": "string",
      "key_points": ["string"]
    }
  ],
  "flashcards": [
    {
      "front": "string",
      "back": "string"
    }
  ]
}
```

Rules:

- `lessons` must be ordered for display.
- `flashcards` may be empty, but the field must exist.

### 2.8 Tutor Response

```json
{
  "workspace_id": "string",
  "concept_id": "string",
  "mode": "tutor",
  "difficulty": "easy | medium | hard",
  "message_id": "string",
  "reply": "string",
  "citations": [
    {
      "source": "string",
      "page": 12,
      "excerpt": "string"
    }
  ],
  "suggested_followups": ["string"]
}
```

Rules:

- `reply` is plain text.
- `citations` may be empty, but the field must exist.

### 2.9 Learning Path Response

```json
{
  "workspace_id": "string",
  "recommended_order": ["concept_id_1", "concept_id_2", "concept_id_3"],
  "focus_areas": ["concept_id_2"],
  "message": "string"
}
```

Rules:

- `recommended_order` must only contain concept IDs from the same workspace.
- `focus_areas` must be a subset of workspace concepts.

## 3. API Endpoints

Base path examples below assume unversioned APIs. Recommended production path: `/api/v1/...`.

### 3.1 Create Workspace

**POST** `/workspace`

Request:

```json
{
  "name": "Physics",
  "subject": "Physics"
}
```

Response `201`:

```json
{
  "workspace": {
    "id": "ws_123",
    "name": "Physics",
    "created_at": "2026-04-04T12:00:00Z",
    "updated_at": "2026-04-04T12:00:00Z",
    "subject": "Physics",
    "file_count": 0,
    "status": "empty"
  }
}
```

### 3.2 List Workspaces

**GET** `/workspace`

Response `200`:

```json
{
  "workspaces": [
    {
      "id": "ws_123",
      "name": "Physics",
      "created_at": "2026-04-04T12:00:00Z",
      "updated_at": "2026-04-04T12:10:00Z",
      "subject": "Physics",
      "file_count": 1,
      "status": "ready"
    }
  ]
}
```

### 3.3 Upload File

**POST** `/workspace/{id}/upload`

Content-Type: `multipart/form-data`

Fields:

- `file`: PDF or supported source file

Response `202` for async processing:

```json
{
  "workspace_id": "ws_123",
  "status": "processing",
  "message": "Upload accepted and parsing started."
}
```

Optional synchronous demo response `200`:

```json
{
  "workspace_id": "ws_123",
  "status": "ready",
  "concepts": [
    {
      "id": "newtons-laws",
      "name": "Newton's Laws",
      "chapter": "Mechanics",
      "description": "Foundational laws of motion",
      "summary": "string",
      "prerequisites": [],
      "keywords": ["motion", "force"],
      "status": "not-started"
    }
  ],
  "graph": {
    "nodes": [],
    "edges": []
  }
}
```

### 3.4 Get Workspace Status

**GET** `/workspace/{id}/status`

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "status": "processing | ready | error",
  "progress": 0.65
}
```

Rules:

- `progress` is normalized from `0.0` to `1.0`.
- Frontend may poll this endpoint after upload until status becomes `ready` or `error`.

### 3.5 Get Workspace

**GET** `/workspace/{id}`

Response `200`:

```json
{
  "workspace": {
    "id": "ws_123",
    "name": "Physics",
    "created_at": "2026-04-04T12:00:00Z",
    "updated_at": "2026-04-04T12:10:00Z",
    "subject": "Physics",
    "file_count": 1,
    "status": "ready"
  }
}
```

### 3.6 Get Full Workspace Payload

**GET** `/workspace/{id}/full`

Response `200`:

```json
{
  "workspace": {
    "id": "ws_123",
    "name": "Physics",
    "created_at": "2026-04-04T12:00:00Z",
    "updated_at": "2026-04-04T12:10:00Z",
    "subject": "Physics",
    "file_count": 1,
    "status": "ready"
  },
  "concepts": [],
  "graph": {
    "nodes": [],
    "edges": []
  },
  "progress": {
    "workspace_id": "ws_123",
    "updated_at": "2026-04-04T12:20:00Z",
    "concepts": {}
  }
}
```

Rules:

- This is the preferred frontend bootstrap endpoint.
- It must be equivalent to calling workspace, concepts, graph, and progress separately.

### 3.7 Get Concepts

**GET** `/workspace/{id}/concepts`

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concepts": [
    {
      "id": "newtons-laws",
      "name": "Newton's Laws",
      "chapter": "Mechanics",
      "description": "Foundational laws of motion",
      "summary": "string",
      "prerequisites": [],
      "keywords": ["motion", "force"],
      "status": "in-progress"
    }
  ]
}
```

### 3.8 Get Concept

**GET** `/workspace/{id}/concept/{concept_id}`

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concept": {
    "id": "newtons-laws",
    "name": "Newton's Laws",
    "chapter": "Mechanics",
    "description": "Foundational laws of motion",
    "summary": "string",
    "prerequisites": [],
    "keywords": ["motion", "force"],
    "status": "in-progress"
  }
}
```

### 3.9 Get Graph

**GET** `/workspace/{id}/graph`

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "graph": {
    "nodes": [
      {
        "id": "newtons-laws",
        "label": "Newton's Laws",
        "chapter": "Mechanics",
        "description": "Foundational laws of motion",
        "progress": "in-progress",
        "position": {
          "x": 120,
          "y": 300
        }
      }
    ],
    "edges": [
      {
        "id": "edge_1",
        "source": "newtons-laws",
        "target": "force",
        "type": "prerequisite",
        "label": "leads to"
      }
    ]
  }
}
```

### 3.10 Generate Story

**POST** `/workspace/{id}/story`

Request:

```json
{
  "concept_id": "newtons-laws"
}
```

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concept_id": "newtons-laws",
  "mode": "story",
  "difficulty": "medium",
  "scenario": "string",
  "questions": [
    {
      "id": "q1",
      "type": "short-answer",
      "prompt": "string"
    }
  ]
}
```

### 3.11 Generate Quiz

**POST** `/workspace/{id}/quiz`

Request:

```json
{
  "concept_id": "newtons-laws"
}
```

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concept_id": "newtons-laws",
  "mode": "quiz",
  "difficulty": "medium",
  "questions": [
    {
      "id": "q1",
      "type": "single",
      "prompt": "string",
      "options": ["A", "B", "C", "D"],
      "answer_key": ["B"],
      "explanation": "string"
    }
  ]
}
```

### 3.12 Generate Micro-Lessons

**POST** `/workspace/{id}/micro-lessons`

Request:

```json
{
  "concept_id": "newtons-laws"
}
```

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concept_id": "newtons-laws",
  "mode": "micro-lessons",
  "difficulty": "easy",
  "lessons": [
    {
      "id": "ml_1",
      "title": "Core Idea",
      "content": "string",
      "key_points": ["point1", "point2"]
    }
  ],
  "flashcards": [
    {
      "front": "What is inertia?",
      "back": "Resistance to change in motion"
    }
  ]
}
```

### 3.13 Tutor Chat

**POST** `/workspace/{id}/tutor`

Request:

```json
{
  "concept_id": "newtons-laws",
  "message": "Explain inertia simply",
  "history": [
    {
      "role": "user",
      "content": "What is Newton's First Law?"
    },
    {
      "role": "assistant",
      "content": "string"
    }
  ]
}
```

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concept_id": "newtons-laws",
  "mode": "tutor",
  "difficulty": "medium",
  "message_id": "msg_123",
  "reply": "string",
  "citations": [
    {
      "source": "textbook.pdf",
      "page": 15,
      "excerpt": "string"
    }
  ],
  "suggested_followups": [
    "Give me an analogy",
    "Test me with one question"
  ]
}
```

### 3.14 Tutor Chat Stream

**POST** `/workspace/{id}/tutor/stream`

Request:

```json
{
  "concept_id": "newtons-laws",
  "message": "Explain inertia simply",
  "history": [
    {
      "role": "user",
      "content": "What is Newton's First Law?"
    }
  ]
}
```

Response:

- `text/event-stream` for incremental chunks
- final completion payload recommended:

```json
{
  "workspace_id": "ws_123",
  "concept_id": "newtons-laws",
  "mode": "tutor",
  "difficulty": "medium",
  "message_id": "msg_123",
  "reply": "string",
  "citations": [],
  "suggested_followups": []
}
```

### 3.15 Get Learning Path

**GET** `/workspace/{id}/learning-path`

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "recommended_order": [
    "concept_1",
    "concept_2",
    "concept_3"
  ],
  "focus_areas": ["concept_2"],
  "message": "Start with basics before moving to advanced topics"
}
```

### 3.16 Get Progress

**GET** `/workspace/{id}/progress`

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "updated_at": "2026-04-04T12:20:00Z",
  "concepts": {
    "newtons-laws": {
      "status": "in-progress",
      "last_mode": "story",
      "score": 0.7,
      "updated_at": "2026-04-04T12:20:00Z"
    }
  }
}
```

### 3.17 Update Progress

**POST** `/workspace/{id}/progress`

Request:

```json
{
  "concept_id": "newtons-laws",
  "status": "mastered",
  "last_mode": "quiz",
  "score": 0.9
}
```

Response `200`:

```json
{
  "workspace_id": "ws_123",
  "concept_id": "newtons-laws",
  "status": "mastered",
  "last_mode": "quiz",
  "score": 0.9,
  "updated_at": "2026-04-04T12:25:00Z"
}
```

## 4. Data Flow

### 4.1 Upload Pipeline

1. Frontend creates or selects a workspace.
2. Frontend uploads a file to `POST /workspace/{id}/upload`.
3. Backend parses the source document.
4. Backend extracts chapters, concepts, descriptions, and relationships.
5. Backend writes:
   - workspace metadata
   - concepts
   - graph
   - vector index
6. Frontend fetches or polls:
   - workspace status
   - workspace
   - concepts
   - graph
   - progress

### 4.2 Runtime Learning Flow

1. Frontend renders concept sidebar from `/concepts` or `/graph`.
2. Frontend renders mindmap from `/graph`.
3. User selects concept and learning mode.
4. Frontend requests mode-specific content:
   - `/story`
   - `/quiz`
   - `/tutor`
   - `/micro-lessons`
5. User interacts with content.
6. Frontend sends progress updates to `/progress`.
7. Backend persists progress and returns updated state.
8. Frontend updates sidebar, graph, and progress indicators.
9. Frontend may fetch `/learning-path` to guide recommended order and focus.

### 4.3 Textual State Flow

```text
Upload File
  -> Parse Document
  -> Extract Concepts + Chapters
  -> Build Graph
  -> Persist Workspace Data
  -> Frontend polls workspace status
  -> Frontend fetches concepts/graph/progress
  -> Sidebar + Mindmap render
  -> User interacts in Story/Quiz/Tutor/Micro-lessons
  -> Progress update sent
  -> Sidebar + Mindmap + modes reflect updated progress
```

## 5. Frontend Expectations

### 5.1 Response Format Rules

- All structured endpoints must return JSON only.
- No markdown-wrapped JSON.
- No partially structured LLM responses.
- No free-form text where a schema is expected.
- Mode generation endpoints should include `difficulty` where supported.

### 5.2 Required Stability Rules

- Concept IDs must remain stable after upload processing finishes.
- Graph node IDs must equal concept IDs exactly.
- Progress responses must use the same concept IDs.
- Missing required fields should be treated as backend contract violations.

### 5.3 Frontend Error Handling Expectations

Error response format:

```json
{
  "error": {
    "code": "string",
    "message": "string",
    "details": {}
  }
}
```

Recommended status codes:

- `400` invalid request
- `404` workspace or concept not found
- `409` workspace busy / processing conflict
- `422` schema validation error
- `500` internal error

Frontend assumptions:

- `processing` workspaces may temporarily return incomplete concepts/graph.
- Frontend may poll `GET /workspace/{id}/status` when status is `processing`.
- If a workspace is `error`, backend should return a helpful message and preserve workspace identity.

## 6. Constraints

### 6.1 Workspace Isolation

- Every endpoint must be workspace-scoped.
- No concept, graph, chat, or progress data may leak across workspaces.
- Backend retrieval must always filter by workspace ID.

### 6.2 Performance

Demo expectations:

- Workspace read endpoints: under 500ms where possible
- Story/quiz generation: under 2 to 3 seconds where possible
- Micro-lessons generation: under 2 to 3 seconds where possible
- Tutor response: under 2 to 3 seconds for short prompts where possible
- Upload processing may be asynchronous if parsing exceeds demo latency

### 6.3 Structured LLM Output

Gemini or any LLM layer must be constrained to schema-validated JSON for:

- concepts
- graph edges
- story
- quiz
- micro-lessons
- tutor metadata

Backend should validate generated output before returning it to frontend.

### 6.4 Contract Discipline

- Do not rename fields without versioning.
- Do not mix presentation text with structured payloads.
- Do not return nullable arrays; use empty arrays instead.
- Do not return nullable objects for required entities.

## 7. Recommended Implementation Notes

- Use Pydantic response models in FastAPI for all endpoint contracts.
- Use explicit backend mappers from LLM output to API schema.
- Persist concept IDs once and reuse them in graph, progress, and mode generation.
- Prefer server-generated timestamps in UTC ISO 8601 format.

## 8. Minimum Frontend-Critical Checklist

Backend is considered contract-complete when it can:

- Create and list workspaces
- Accept file upload for a workspace
- Expose upload processing status
- Return stable concepts for a workspace
- Return a full workspace bootstrap payload
- Return a concept by ID
- Return graph nodes and edges for a workspace
- Return structured story content for a concept
- Return structured quiz content for a concept
- Return structured micro-lessons for a concept
- Return tutor responses for a concept
- Return learning path guidance for a workspace
- Read and update progress by concept

This contract is the source of truth for frontend-backend integration in MemarAI.
