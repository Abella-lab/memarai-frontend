# MemarAI Platform - Technical Design Document

## Overview

MemarAI is an AI-powered learning platform designed for hackathon success through visible intelligence and polished user experience. The platform transforms Ethiopian Physics education (Motion & Forces) into an interactive knowledge graph experience with flexible, mode-based learning journeys.

### Design Philosophy: Experience Over Architecture

This design prioritizes demo impact over architectural purity:

- **Visible Intelligence (70% effort)**: Real-time AI responses with streaming UI, smooth transitions, and adaptive feedback that judges can see
- **Strategic Pre-caching**: Pre-generate stories and initial questions to eliminate demo failures
- **Simplified Backend (30% effort)**: Thin service layers, JSON file storage, direct API calls - no over-engineering
- **Ruthless Scope Focus**: Single Physics workspace, 10-15 concepts, mock authentication, pre-seeded demo data

### Core Value Proposition

Users click a concept node → select learning modes → experience AI-powered learning with:
- Streaming word-by-word AI responses (visible intelligence)
- Smooth Framer Motion transitions between modes
- Real-time graph updates showing mastery progress
- Context-aware AI that remembers the learning journey

### Technology Stack Rationale

**Frontend: Next.js 14 App Router** (not React + Vite)
- Route-based learning states enable shareable URLs and browser history
- Server Actions simplify AI API calls without separate REST endpoints
- Built-in streaming for word-by-word AI response effects
- Server-side rendering for fast initial loads

**Backend: FastAPI with Simplified DDD**
- Thin domain services (no heavy abstractions)
- JSON file storage for graphs and context (simple, fast, debuggable)
- Direct Gemini/Groq API calls (no complex agent frameworks)
- SQLite for minimal relational data (users, progress)

**AI Strategy: Hybrid Pre-generation + Real-time**
- Pre-generate: Stories, first questions, scenarios (demo reliability)
- Real-time: Evaluation, follow-up questions, adaptive feedback (visible intelligence)
- Context preservation: JSON files per user+workspace+concept
- Fallback content if AI fails (never break the demo)

**Graph Visualization: React Flow**
- Handles 15-20 nodes with smooth animations
- Built-in pan/zoom/drag interactions
- Easy node styling for mastery levels
- Performant for real-time updates

**State Management: Zustand**
- Simpler than Redux, perfect for hackathon velocity
- Minimal boilerplate, easy debugging
- Works seamlessly with Next.js App Router

### System Boundaries

**In Scope (Hackathon Demo)**:
- Single Physics workspace (Motion & Forces)
- 10-15 concepts with pre-built knowledge graph
- 4 learning modes (Story, Socratic, Challenge, Real-World)
- Mock authentication (single demo user)
- Basic teacher view (read-only progress)
- Desktop-first responsive design

**Out of Scope (Future)**:
- Multi-workspace management
- Teacher content upload
- Complex authentication/authorization
- Full mobile optimization
- Amharic localization
- Advanced analytics dashboards

## Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           Next.js 14 App Router Frontend               │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐ │ │
│  │  │ Sidebar  │  │ Journey  │  │   Graph Panel        │ │ │
│  │  │   Tree   │  │  Panel   │  │   (React Flow)       │ │ │
│  │  └──────────┘  └──────────┘  └──────────────────────┘ │ │
│  │                                                          │ │
│  │  State: Zustand Stores (Auth, Workspace, Journey)       │ │
│  │  Animations: Framer Motion                              │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/REST + Server Actions
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (Python)                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                   API Layer (Routes)                    │ │
│  │  /auth  /workspaces  /concepts  /learning  /progress   │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Domain Services (Thin Layer)               │ │
│  │  AuthService  WorkspaceService  LearningService        │ │
│  │  AIService    ProgressService   GraphService           │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                  Data Access Layer                      │ │
│  │  SQLite (Users, Progress)  JSON Files (Graphs, Context)│ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Direct API Calls
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    External AI Services                      │
│  ┌──────────────────┐         ┌──────────────────────────┐ │
│  │   Gemini API     │         │   Groq API (Llama 3.3)   │ │
│  │  (Primary)       │         │   (Fallback/Fast)        │ │
│  └──────────────────┘         └──────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────┐  │
│  │   Chroma Vector DB (Concept Embeddings - Optional)   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow: User Learning Journey

```
1. User clicks concept node in Graph Panel
   ↓
2. Frontend: Mode Selection UI appears (5 patterns)
   ↓
3. User selects modes (e.g., Story → Socratic → Challenge)
   ↓
4. Frontend: Server Action calls /learning/start
   ↓
5. Backend: Loads pre-generated story from JSON cache
   ↓
6. Backend: Initializes context store (user+workspace+concept.json)
   ↓
7. Frontend: Streams story with word-by-word effect
   ↓
8. User advances to Socratic mode
   ↓
9. Backend: Loads first question from cache
   ↓
10. User submits answer
    ↓
11. Backend: Real-time AI call to Gemini/Groq for evaluation
    ↓
12. Backend: Updates context JSON with answer + feedback
    ↓
13. Backend: Generates follow-up question using context
    ↓
14. Frontend: Streams AI response with typing effect
    ↓
15. User completes Challenge mode
    ↓
16. Backend: Calculates mastery level, updates SQLite
    ↓
17. Backend: Triggers graph update event
    ↓
18. Frontend: Animates node color change (mastery indicator)
    ↓
19. Frontend: Confetti animation for completion
```

### Deployment Architecture (Hackathon)

```
┌─────────────────────────────────────────────────────────────┐
│                      Vercel (Frontend)                       │
│  Next.js App Router deployed with automatic HTTPS           │
│  Environment: NEXT_PUBLIC_API_URL, AI API keys              │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                 Railway/Render (Backend)                     │
│  FastAPI + Uvicorn                                          │
│  SQLite file storage                                        │
│  JSON files in /data directory                              │
│  Environment: GEMINI_API_KEY, GROQ_API_KEY                  │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### Frontend Component Hierarchy

```
app/
├── layout.tsx                    # Root layout with providers
├── page.tsx                      # Landing page with CTA
├── dashboard/
│   └── page.tsx                  # Global analytics dashboard
├── workspace/
│   └── [workspaceId]/
│       └── page.tsx              # Three-panel workspace layout
└── api/                          # Server Actions (not REST routes)
    ├── auth.ts
    ├── learning.ts
    └── progress.ts

components/
├── layout/
│   ├── ThreePanelLayout.tsx     # Main workspace container
│   ├── SidebarTree.tsx          # Hierarchical concept navigation
│   ├── JourneyPanel.tsx         # Learning mode content area
│   └── GraphPanel.tsx           # React Flow graph visualization
├── learning/
│   ├── ModeSelector.tsx         # 5-pattern mode selection UI
│   ├── StoryMode.tsx            # Narrative display with streaming
│   ├── SocraticMode.tsx         # Question-answer interface
│   ├── ChallengeMode.tsx        # Assessment UI with scoring
│   └── RealWorldMode.tsx        # Scenario display
├── graph/
│   ├── ConceptNode.tsx          # Custom React Flow node
│   ├── ConceptEdge.tsx          # Custom React Flow edge
│   └── GraphControls.tsx        # Zoom/pan/reset controls
├── ui/
│   ├── StreamingText.tsx        # Word-by-word typing effect
│   ├── ProgressBar.tsx          # Mastery level indicator
│   ├── LoadingSpinner.tsx       # Loading states
│   └── ConfettiAnimation.tsx    # Completion celebration
└── dashboard/
    ├── AnalyticsCard.tsx        # Metric display card
    └── ProgressChart.tsx        # Chart.js visualization

stores/
├── authStore.ts                 # Zustand: user session
├── workspaceStore.ts            # Zustand: workspace data
└── journeyStore.ts              # Zustand: learning journey state
```

### Backend Service Architecture

```
app/
├── main.py                      # FastAPI app initialization
├── api/
│   ├── routes/
│   │   ├── auth.py              # POST /auth/login, /auth/logout
│   │   ├── workspaces.py        # GET /workspaces, /workspaces/{id}
│   │   ├── concepts.py          # GET /concepts/{id}
│   │   ├── learning.py          # POST /learning/start, /learning/answer
│   │   └── progress.py          # GET /progress, POST /progress/update
│   └── middleware/
│       ├── auth.py              # JWT token validation
│       └── error_handler.py     # Global exception handling
├── domain/
│   ├── models/
│   │   ├── user.py              # User, Session
│   │   ├── workspace.py         # Workspace, Concept
│   │   ├── learning.py          # LearningJourney, ModeState
│   │   └── progress.py          # ProgressRecord, MasteryLevel
│   └── services/
│       ├── auth_service.py      # Authentication logic
│       ├── workspace_service.py # Workspace/concept retrieval
│       ├── learning_service.py  # Mode orchestration
│       ├── ai_service.py        # AI API calls + context management
│       ├── progress_service.py  # Progress tracking + analytics
│       └── graph_service.py     # NetworkX → JSON export
├── infrastructure/
│   ├── database/
│   │   ├── sqlite_db.py         # SQLAlchemy setup
│   │   └── models.py            # ORM models
│   ├── storage/
│   │   ├── json_store.py        # JSON file read/write
│   │   └── context_store.py     # Context JSON management
│   └── ai/
│       ├── gemini_client.py     # Gemini API wrapper
│       ├── groq_client.py       # Groq API wrapper
│       └── prompt_templates.py  # Prompt engineering
└── scripts/
    ├── seed_demo_data.py        # Create Physics workspace + demo user
    └── reset_database.py        # Clear and re-seed
```

### Key Interface Contracts

#### Frontend → Backend API

```typescript
// Server Action: Start learning journey
async function startLearningJourney(
  conceptId: string,
  selectedModes: LearningMode[]
): Promise<{
  journeyId: string;
  currentMode: LearningMode;
  content: string; // Pre-generated or AI-generated
  contextId: string;
}>;

// Server Action: Submit answer (Socratic/Challenge)
async function submitAnswer(
  journeyId: string,
  answer: string
): Promise<{
  feedback: string; // Streamed from AI
  nextQuestion?: string;
  score?: number;
  isComplete: boolean;
}>;

// Server Action: Get graph data
async function getWorkspaceGraph(
  workspaceId: string
): Promise<{
  nodes: Array<{
    id: string;
    label: string;
    masteryLevel: number; // 0-100
    position: { x: number; y: number };
  }>;
  edges: Array<{
    source: string;
    target: string;
    label: string; // Relationship type
  }>;
}>;
```

#### Backend Services

```python
# AIService: Core AI interaction
class AIService:
    async def generate_story(
        self, concept: Concept, context: dict
    ) -> str:
        """Generate narrative using Gemini/Groq with context"""
        
    async def evaluate_answer(
        self, question: str, answer: str, context: dict
    ) -> tuple[str, float]:
        """Return (feedback, confidence_score)"""
        
    async def generate_followup_question(
        self, conversation_history: list, context: dict
    ) -> str:
        """Context-aware next question"""
        
    async def generate_challenge(
        self, concept: Concept, difficulty: str
    ) -> list[Question]:
        """Generate assessment questions"""

# GraphService: NetworkX operations
class GraphService:
    def build_graph(self, concepts: list[Concept]) -> nx.DiGraph:
        """Create NetworkX graph from concepts"""
        
    def export_to_json(self, graph: nx.DiGraph) -> dict:
        """Convert to React Flow format"""
        
    def calculate_layout(
        self, graph: nx.DiGraph
    ) -> dict[str, tuple[float, float]]:
        """Hierarchical layout for 15-20 nodes"""

# ContextStore: JSON-based context management
class ContextStore:
    def save_context(
        self, user_id: str, workspace_id: str, 
        concept_id: str, context: dict
    ) -> None:
        """Save to data/contexts/{user}_{workspace}_{concept}.json"""
        
    def load_context(
        self, user_id: str, workspace_id: str, concept_id: str
    ) -> dict:
        """Load context JSON or return empty dict"""
        
    def append_interaction(
        self, context_id: str, interaction: dict
    ) -> None:
        """Add Q&A pair to context history"""
```

## Data Models

### Database Schema (SQLite)

```sql
-- Users table (simplified for demo)
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL, -- 'student', 'teacher', 'self_learner'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workspaces table
CREATE TABLE workspaces (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    graph_file_path TEXT NOT NULL, -- Path to JSON file
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Concepts table
CREATE TABLE concepts (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    grade_level TEXT,
    embedding_id TEXT, -- Reference to Chroma (optional)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

-- Concept relationships (for graph edges)
CREATE TABLE concept_relationships (
    id TEXT PRIMARY KEY,
    source_concept_id TEXT NOT NULL,
    target_concept_id TEXT NOT NULL,
    relationship_type TEXT NOT NULL, -- 'prerequisite', 'related', 'extends'
    FOREIGN KEY (source_concept_id) REFERENCES concepts(id),
    FOREIGN KEY (target_concept_id) REFERENCES concepts(id),
    UNIQUE(source_concept_id, target_concept_id, relationship_type)
);

-- Progress records
CREATE TABLE progress_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    concept_id TEXT NOT NULL,
    mastery_level REAL DEFAULT 0.0, -- 0.0 to 100.0
    time_spent_seconds INTEGER DEFAULT 0,
    modes_completed TEXT, -- JSON array: ["story", "socratic"]
    last_interaction_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (concept_id) REFERENCES concepts(id),
    UNIQUE(user_id, concept_id)
);

-- Learning sessions (for analytics)
CREATE TABLE learning_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    concept_id TEXT NOT NULL,
    mode TEXT NOT NULL, -- 'story', 'socratic', 'challenge', 'real_world'
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    score REAL, -- For challenge mode
    context_file_path TEXT, -- Path to context JSON
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (concept_id) REFERENCES concepts(id)
);

-- Indexes for performance
CREATE INDEX idx_progress_user ON progress_records(user_id);
CREATE INDEX idx_progress_concept ON progress_records(concept_id);
CREATE INDEX idx_sessions_user ON learning_sessions(user_id);
CREATE INDEX idx_concepts_workspace ON concepts(workspace_id);
```

### JSON Data Structures

#### Knowledge Graph JSON (React Flow Format)

```json
{
  "workspaceId": "physics-motion-forces",
  "nodes": [
    {
      "id": "concept-1",
      "type": "conceptNode",
      "position": { "x": 100, "y": 50 },
      "data": {
        "label": "Newton's First Law",
        "description": "Law of Inertia",
        "masteryLevel": 75.5,
        "gradeLevel": "Grade 9",
        "isPrerequisite": false
      }
    },
    {
      "id": "concept-2",
      "type": "conceptNode",
      "position": { "x": 300, "y": 50 },
      "data": {
        "label": "Force and Acceleration",
        "description": "Newton's Second Law",
        "masteryLevel": 0,
        "gradeLevel": "Grade 9",
        "isPrerequisite": false
      }
    }
  ],
  "edges": [
    {
      "id": "edge-1-2",
      "source": "concept-1",
      "target": "concept-2",
      "type": "smoothstep",
      "label": "prerequisite",
      "animated": false
    }
  ]
}
```

#### Context Store JSON

```json
{
  "contextId": "user123_physics_concept1",
  "userId": "user123",
  "workspaceId": "physics-motion-forces",
  "conceptId": "concept-1",
  "conceptTitle": "Newton's First Law",
  "createdAt": "2024-01-15T10:30:00Z",
  "lastUpdatedAt": "2024-01-15T10:45:00Z",
  "selectedModes": ["story", "socratic", "challenge"],
  "currentMode": "socratic",
  "modeStates": {
    "story": {
      "completed": true,
      "content": "Once upon a time, a hockey puck...",
      "timeSpent": 120
    },
    "socratic": {
      "completed": false,
      "questionCount": 3,
      "conversationHistory": [
        {
          "question": "What happens to an object at rest?",
          "answer": "It stays at rest unless a force acts on it",
          "feedback": "Excellent! You've grasped the core concept.",
          "timestamp": "2024-01-15T10:40:00Z"
        }
      ]
    }
  },
  "learningInsights": {
    "strengths": ["Understanding of inertia"],
    "gaps": ["Application to real-world scenarios"],
    "suggestedNext": "concept-2"
  }
}
```

#### Pre-generated Content Cache JSON

```json
{
  "conceptId": "concept-1",
  "conceptTitle": "Newton's First Law",
  "preGeneratedContent": {
    "story": {
      "content": "Imagine you're playing ice hockey on a perfectly smooth rink...",
      "generatedAt": "2024-01-10T08:00:00Z",
      "model": "gemini-pro"
    },
    "socraticQuestions": [
      {
        "question": "What happens to an object at rest if no forces act on it?",
        "expectedConcepts": ["inertia", "rest", "force"],
        "difficulty": "easy"
      },
      {
        "question": "Why do passengers lurch forward when a car suddenly stops?",
        "expectedConcepts": ["inertia", "motion", "force"],
        "difficulty": "medium"
      }
    ],
    "challengeQuestions": [
      {
        "type": "multiple_choice",
        "question": "Which statement best describes Newton's First Law?",
        "options": [
          "Objects in motion stay in motion unless acted upon by a force",
          "Force equals mass times acceleration",
          "Every action has an equal and opposite reaction",
          "Energy cannot be created or destroyed"
        ],
        "correctAnswer": 0,
        "explanation": "This is the definition of the law of inertia."
      }
    ],
    "realWorldScenario": {
      "title": "Seatbelts and Safety",
      "scenario": "You're riding in a taxi in Addis Ababa when the driver suddenly brakes...",
      "questions": [
        "Why do you feel pushed forward?",
        "How do seatbelts use Newton's First Law to protect you?"
      ]
    }
  }
}
```

### Domain Models (Python)

```python
from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from typing import Optional

class UserRole(Enum):
    STUDENT = "student"
    TEACHER = "teacher"
    SELF_LEARNER = "self_learner"

class LearningMode(Enum):
    STORY = "story"
    SOCRATIC = "socratic"
    CHALLENGE = "challenge"
    REAL_WORLD = "real_world"

@dataclass
class User:
    id: str
    username: str
    email: str
    role: UserRole
    created_at: datetime

@dataclass
class Concept:
    id: str
    workspace_id: str
    title: str
    description: str
    grade_level: str
    embedding_id: Optional[str] = None

@dataclass
class ConceptRelationship:
    source_concept_id: str
    target_concept_id: str
    relationship_type: str  # 'prerequisite', 'related', 'extends'

@dataclass
class ProgressRecord:
    id: str
    user_id: str
    concept_id: str
    mastery_level: float  # 0.0 to 100.0
    time_spent_seconds: int
    modes_completed: list[LearningMode]
    last_interaction_at: datetime

@dataclass
class LearningJourney:
    id: str
    user_id: str
    concept_id: str
    selected_modes: list[LearningMode]
    current_mode: LearningMode
    context_file_path: str
    started_at: datetime

@dataclass
class ModeState:
    mode: LearningMode
    completed: bool
    time_spent: int
    data: dict  # Mode-specific data (questions, scores, etc.)

@dataclass
class AIResponse:
    content: str
    model: str  # 'gemini-pro' or 'llama-3.3-70b'
    tokens_used: int
    latency_ms: int
```


### Frontend State Models (TypeScript)

```typescript
// Zustand Store: Authentication
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

// Zustand Store: Workspace
interface WorkspaceState {
  currentWorkspace: Workspace | null;
  graph: GraphData | null;
  concepts: Concept[];
  loadWorkspace: (workspaceId: string) => Promise<void>;
  updateNodeMastery: (conceptId: string, mastery: number) => void;
}

// Zustand Store: Learning Journey
interface JourneyState {
  journeyId: string | null;
  conceptId: string | null;
  selectedModes: LearningMode[];
  currentMode: LearningMode | null;
  modeStates: Record<LearningMode, ModeState>;
  conversationHistory: Message[];
  startJourney: (conceptId: string, modes: LearningMode[]) => Promise<void>;
  submitAnswer: (answer: string) => Promise<AIResponse>;
  advanceMode: () => void;
  exitJourney: () => void;
}

// React Flow Graph Data
interface GraphData {
  nodes: Array<{
    id: string;
    type: 'conceptNode';
    position: { x: number; y: number };
    data: {
      label: string;
      description: string;
      masteryLevel: number;
      gradeLevel: string;
      isPrerequisite: boolean;
    };
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    type: 'smoothstep';
    label: string;
    animated: boolean;
  }>;
}
```

## Error Handling

### Error Categories and Strategies

#### 1. AI Service Failures (Critical for Demo)

**Strategy: Graceful Degradation with Fallbacks**

```python
class AIService:
    async def generate_with_fallback(
        self, prompt: str, context: dict
    ) -> str:
        """Try Gemini → Groq → Cached Content → Generic Fallback"""
        
        # Primary: Gemini API
        try:
            response = await self.gemini_client.generate(prompt, context)
            return response
        except GeminiAPIError as e:
            logger.warning(f"Gemini failed: {e}, trying Groq")
        
        # Fallback 1: Groq API
        try:
            response = await self.groq_client.generate(prompt, context)
            return response
        except GroqAPIError as e:
            logger.warning(f"Groq failed: {e}, using cached content")
        
        # Fallback 2: Pre-generated cache
        cached = self.content_cache.get(context['concept_id'], context['mode'])
        if cached:
            return cached
        
        # Fallback 3: Generic content (never break demo)
        return self._get_generic_fallback(context['mode'])
```

**Frontend Handling:**

```typescript
// Show loading state with timeout
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const timeout = setTimeout(() => {
    if (isLoading) {
      setError("AI is taking longer than expected. Using cached content...");
      // Load fallback content
    }
  }, 10000); // 10 second timeout
  
  return () => clearTimeout(timeout);
}, [isLoading]);
```

#### 2. Network Failures

**Strategy: Retry with Exponential Backoff**

```python
from tenacity import retry, stop_after_attempt, wait_exponential

class APIClient:
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10),
        reraise=True
    )
    async def call_api(self, endpoint: str, data: dict) -> dict:
        """Retry failed requests up to 3 times"""
        async with httpx.AsyncClient() as client:
            response = await client.post(endpoint, json=data)
            response.raise_for_status()
            return response.json()
```

**Frontend Handling:**

```typescript
// Optimistic UI updates with rollback
const submitAnswer = async (answer: string) => {
  // Optimistically update UI
  const optimisticMessage = { role: 'user', content: answer };
  setMessages(prev => [...prev, optimisticMessage]);
  
  try {
    const response = await api.submitAnswer(journeyId, answer);
    // Replace optimistic update with real response
    setMessages(prev => [...prev.slice(0, -1), response]);
  } catch (error) {
    // Rollback optimistic update
    setMessages(prev => prev.slice(0, -1));
    toast.error("Failed to submit answer. Please try again.");
  }
};
```

#### 3. Database Errors

**Strategy: Transaction Rollback + Logging**

```python
from sqlalchemy.exc import SQLAlchemyError

class ProgressService:
    async def update_progress(
        self, user_id: str, concept_id: str, mastery: float
    ) -> None:
        async with self.db.begin() as transaction:
            try:
                # Update progress record
                await self.db.execute(
                    update(ProgressRecord)
                    .where(ProgressRecord.user_id == user_id)
                    .where(ProgressRecord.concept_id == concept_id)
                    .values(mastery_level=mastery)
                )
                
                # Update analytics cache
                await self.analytics.recalculate(user_id)
                
                await transaction.commit()
            except SQLAlchemyError as e:
                await transaction.rollback()
                logger.error(f"Progress update failed: {e}")
                raise ProgressUpdateError("Failed to save progress")
```

#### 4. Context Store Corruption

**Strategy: Validation + Auto-repair**

```python
from pydantic import BaseModel, ValidationError

class ContextSchema(BaseModel):
    contextId: str
    userId: str
    workspaceId: str
    conceptId: str
    selectedModes: list[str]
    modeStates: dict

class ContextStore:
    def load_context(self, context_id: str) -> dict:
        """Load and validate context JSON"""
        try:
            with open(f"data/contexts/{context_id}.json") as f:
                data = json.load(f)
            
            # Validate schema
            validated = ContextSchema(**data)
            return validated.dict()
            
        except FileNotFoundError:
            logger.info(f"Context {context_id} not found, creating new")
            return self._create_empty_context(context_id)
            
        except ValidationError as e:
            logger.error(f"Context {context_id} corrupted: {e}")
            # Backup corrupted file
            shutil.copy(
                f"data/contexts/{context_id}.json",
                f"data/contexts/corrupted/{context_id}_{int(time.time())}.json"
            )
            # Return fresh context
            return self._create_empty_context(context_id)
```

#### 5. Frontend Error Boundaries

```typescript
// React Error Boundary for graceful UI failures
class ErrorBoundary extends React.Component<Props, State> {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to monitoring service
    console.error('Component error:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h2>Something went wrong</h2>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

### Error Response Format

```json
{
  "error": {
    "code": "AI_SERVICE_UNAVAILABLE",
    "message": "AI service is temporarily unavailable",
    "details": "Gemini API rate limit exceeded",
    "fallbackUsed": true,
    "retryAfter": 60
  }
}
```

### Error Codes

| Code | Description | User Action | Fallback |
|------|-------------|-------------|----------|
| `AUTH_INVALID_TOKEN` | Session expired | Re-login | Redirect to login |
| `AI_SERVICE_UNAVAILABLE` | AI API down | Wait/retry | Use cached content |
| `CONCEPT_NOT_FOUND` | Invalid concept ID | Go back | Show error page |
| `PROGRESS_UPDATE_FAILED` | DB write failed | Retry | Queue for later |
| `CONTEXT_CORRUPTED` | Invalid context JSON | Continue | Create fresh context |
| `RATE_LIMIT_EXCEEDED` | Too many requests | Wait | Show cooldown timer |

## Testing Strategy

### Dual Testing Approach

MemarAI uses both unit tests and property-based tests for comprehensive coverage:

- **Unit Tests**: Verify specific examples, edge cases, and integration points
- **Property Tests**: Verify universal properties across randomized inputs (minimum 100 iterations)

### Unit Testing Strategy

**Focus Areas:**
1. **Specific Examples**: Concrete test cases demonstrating correct behavior
2. **Edge Cases**: Empty inputs, boundary conditions, error states
3. **Integration Points**: API endpoints, database operations, AI service calls
4. **UI Components**: React component rendering, user interactions

**Technology:**
- Frontend: Jest + React Testing Library
- Backend: pytest + pytest-asyncio

**Example Unit Tests:**

```python
# Backend: test_learning_service.py
import pytest
from app.domain.services.learning_service import LearningService

@pytest.mark.asyncio
async def test_start_journey_with_all_modes():
    """Test starting a journey with all 4 modes selected"""
    service = LearningService()
    journey = await service.start_journey(
        user_id="user123",
        concept_id="concept-1",
        selected_modes=["story", "socratic", "challenge", "real_world"]
    )
    
    assert journey.current_mode == "story"
    assert len(journey.selected_modes) == 4
    assert journey.context_file_path.endswith(".json")

@pytest.mark.asyncio
async def test_submit_answer_updates_context():
    """Test that submitting an answer updates context store"""
    service = LearningService()
    journey = await service.start_journey("user123", "concept-1", ["socratic"])
    
    response = await service.submit_answer(
        journey_id=journey.id,
        answer="Objects stay at rest unless a force acts on them"
    )
    
    # Verify context was updated
    context = service.context_store.load_context(journey.context_id)
    assert len(context['modeStates']['socratic']['conversationHistory']) == 1
    assert response.feedback is not None
```

```typescript
// Frontend: JourneyPanel.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { JourneyPanel } from '@/components/layout/JourneyPanel';

describe('JourneyPanel', () => {
  it('displays mode selector when concept is clicked', () => {
    render(<JourneyPanel conceptId="concept-1" />);
    
    expect(screen.getByText('Select Learning Modes')).toBeInTheDocument();
    expect(screen.getByText('Full Guided Journey')).toBeInTheDocument();
    expect(screen.getByText('Exercise/Notes Only')).toBeInTheDocument();
  });
  
  it('starts journey when modes are selected', async () => {
    const mockStartJourney = jest.fn();
    render(
      <JourneyPanel 
        conceptId="concept-1" 
        onStartJourney={mockStartJourney}
      />
    );
    
    fireEvent.click(screen.getByText('Story Mode'));
    fireEvent.click(screen.getByText('Socratic Mode'));
    fireEvent.click(screen.getByText('Start Journey'));
    
    expect(mockStartJourney).toHaveBeenCalledWith(['story', 'socratic']);
  });
});
```

### Property-Based Testing Strategy

**Library:** Hypothesis (Python) / fast-check (TypeScript)

**Configuration:** Minimum 100 iterations per property test

**Tagging Format:** Each test references its design document property:
```python
# Feature: memar-ai-platform, Property 1: Authentication State Consistency
```

**Focus Areas:**
1. **State Invariants**: Properties that must hold across all state transitions
2. **Round-trip Properties**: Serialization/deserialization, parsing/printing
3. **Idempotence**: Operations that should have same effect when repeated
4. **Relationship Consistency**: Graph edges, prerequisite chains

**Example Property Tests:**

```python
# Backend: test_properties.py
from hypothesis import given, strategies as st
import pytest

# Feature: memar-ai-platform, Property 6: Content Round-Trip Property
@given(st.text(min_size=1, max_size=1000))
@pytest.mark.property_test
def test_content_parsing_roundtrip(content: str):
    """
    FOR ALL textbook content, parsing then pretty-printing then parsing
    SHALL produce structurally equivalent data
    """
    from app.domain.services.content_parser import ContentParser
    
    parser = ContentParser()
    
    # Parse → Pretty Print → Parse
    parsed1 = parser.parse(content)
    printed = parser.pretty_print(parsed1)
    parsed2 = parser.parse(printed)
    
    # Structural equivalence
    assert parsed1.structure == parsed2.structure
    assert parsed1.metadata == parsed2.metadata

# Feature: memar-ai-platform, Property 7: Progress Record Idempotence
@given(
    user_id=st.text(min_size=1),
    concept_id=st.text(min_size=1),
    mastery=st.floats(min_value=0.0, max_value=100.0)
)
@pytest.mark.property_test
@pytest.mark.asyncio
async def test_progress_update_idempotence(
    user_id: str, concept_id: str, mastery: float
):
    """
    FOR ALL progress records, updating the same data multiple times
    SHALL result in a single stored record
    """
    from app.domain.services.progress_service import ProgressService
    
    service = ProgressService()
    
    # Update same progress 3 times
    await service.update_progress(user_id, concept_id, mastery)
    await service.update_progress(user_id, concept_id, mastery)
    await service.update_progress(user_id, concept_id, mastery)
    
    # Should have exactly 1 record
    records = await service.get_progress_records(user_id, concept_id)
    assert len(records) == 1
    assert records[0].mastery_level == mastery
```

```typescript
// Frontend: graph.property.test.ts
import fc from 'fast-check';
import { GraphService } from '@/lib/graph-service';

// Feature: memar-ai-platform, Property 13: Graph Node-Concept Bijection
describe('Graph Properties', () => {
  it('maintains one-to-one mapping between concepts and nodes', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string(),
            title: fc.string(),
            description: fc.string(),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (concepts) => {
          const graphService = new GraphService();
          const graph = graphService.buildGraph(concepts);
          
          // Bijection: |concepts| = |nodes|
          expect(graph.nodes.length).toBe(concepts.length);
          
          // Every concept has exactly one node
          concepts.forEach(concept => {
            const matchingNodes = graph.nodes.filter(
              node => node.data.conceptId === concept.id
            );
            expect(matchingNodes.length).toBe(1);
          });
          
          // Every node maps to exactly one concept
          graph.nodes.forEach(node => {
            const matchingConcepts = concepts.filter(
              concept => concept.id === node.data.conceptId
            );
            expect(matchingConcepts.length).toBe(1);
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Testing

**Scope:** End-to-end user flows for demo scenarios

```python
# test_integration.py
import pytest
from httpx import AsyncClient

@pytest.mark.integration
@pytest.mark.asyncio
async def test_complete_learning_journey_flow():
    """Test full user journey: login → select concept → complete modes → check progress"""
    async with AsyncClient(base_url="http://localhost:8000") as client:
        # 1. Login
        login_response = await client.post("/auth/login", json={
            "username": "demo_user",
            "password": "demo_pass"
        })
        assert login_response.status_code == 200
        token = login_response.json()["token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # 2. Get workspace
        workspace_response = await client.get(
            "/workspaces/physics-motion-forces",
            headers=headers
        )
        assert workspace_response.status_code == 200
        
        # 3. Start learning journey
        journey_response = await client.post(
            "/learning/start",
            json={
                "conceptId": "concept-1",
                "selectedModes": ["story", "socratic", "challenge"]
            },
            headers=headers
        )
        assert journey_response.status_code == 200
        journey_id = journey_response.json()["journeyId"]
        
        # 4. Submit answer in Socratic mode
        answer_response = await client.post(
            f"/learning/{journey_id}/answer",
            json={"answer": "Objects stay at rest unless acted upon"},
            headers=headers
        )
        assert answer_response.status_code == 200
        assert "feedback" in answer_response.json()
        
        # 5. Check progress updated
        progress_response = await client.get(
            "/progress?conceptId=concept-1",
            headers=headers
        )
        assert progress_response.status_code == 200
        assert progress_response.json()["masteryLevel"] > 0
```

### Performance Testing

**Tool:** Locust for load testing

```python
# locustfile.py
from locust import HttpUser, task, between

class MemarAIUser(HttpUser):
    wait_time = between(1, 3)
    
    def on_start(self):
        """Login before starting tasks"""
        response = self.client.post("/auth/login", json={
            "username": "demo_user",
            "password": "demo_pass"
        })
        self.token = response.json()["token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    @task(3)
    def view_workspace(self):
        """Most common action: viewing workspace"""
        self.client.get(
            "/workspaces/physics-motion-forces",
            headers=self.headers
        )
    
    @task(2)
    def start_learning(self):
        """Start a learning journey"""
        self.client.post(
            "/learning/start",
            json={
                "conceptId": "concept-1",
                "selectedModes": ["story", "socratic"]
            },
            headers=self.headers
        )
    
    @task(1)
    def check_progress(self):
        """Check progress dashboard"""
        self.client.get("/progress", headers=self.headers)

# Run: locust -f locustfile.py --users 100 --spawn-rate 10
```

### Test Coverage Goals

| Component | Unit Test Coverage | Property Tests | Integration Tests |
|-----------|-------------------|----------------|-------------------|
| Backend Services | 80%+ | 5+ properties | 3+ flows |
| API Endpoints | 90%+ | N/A | 10+ endpoints |
| Frontend Components | 70%+ | 3+ properties | 2+ flows |
| AI Integration | 60%+ (mocked) | 2+ properties | 1+ flow |

### CI/CD Test Pipeline

```yaml
# .github/workflows/test.yml
name: Test Pipeline

on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
          pip install pytest pytest-asyncio hypothesis pytest-cov
      - name: Run unit tests
        run: pytest tests/unit --cov=app --cov-report=xml
      - name: Run property tests
        run: pytest tests/properties -m property_test --hypothesis-profile=ci
      - name: Run integration tests
        run: pytest tests/integration -m integration
  
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Run tests
        run: npm test -- --coverage
      - name: Run property tests
        run: npm run test:properties
```

