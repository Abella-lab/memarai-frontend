// ── Auth ──────────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

// ── Workspace ─────────────────────────────────────────────────────────────────
export interface WorkspaceSummary {
  id: string;
  name: string;
  subject: string;
  file_count: number;
  status: "empty" | "processing" | "ready" | "error";
  created_at: string;
  updated_at: string;
}

// ── Concept ───────────────────────────────────────────────────────────────────
export interface Concept {
  id: string;
  name: string;
  chapter: string;
  description: string;
  summary: string;
  prerequisites: string[];
  keywords: string[];
  status: "not-started" | "in-progress" | "mastered";
}

// ── Graph ─────────────────────────────────────────────────────────────────────
export interface GraphNode {
  id: string;
  label: string;
  chapter: string;
  description: string;
  progress: "not-started" | "in-progress" | "mastered";
  position: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  label: string;
}

export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ── Progress ──────────────────────────────────────────────────────────────────
export interface ConceptProgress {
  status: "not-started" | "in-progress" | "mastered";
  last_mode: string | null;
  score: number | null;
  updated_at: string;
}

export interface ProgressMap {
  workspace_id: string;
  updated_at: string;
  concepts: Record<string, ConceptProgress>;
}

// ── Full workspace payload ────────────────────────────────────────────────────
export interface FullWorkspace {
  workspace: WorkspaceSummary;
  concepts: Concept[];
  graph: Graph;
  progress: ProgressMap;
}

// ── Story ─────────────────────────────────────────────────────────────────────
export interface StoryQuestion {
  id: string;
  type: "short-answer" | "multiple-choice";
  prompt: string;
  options?: string[];
}

export interface StoryResponse {
  workspace_id: string;
  concept_id: string;
  mode: "story";
  difficulty: string;
  scenario: string;
  questions: StoryQuestion[];
}

// ── Quiz ──────────────────────────────────────────────────────────────────────
export interface QuizQuestion {
  id: string;
  type: "single" | "multiple" | "short";
  prompt: string;
  options?: string[];
  answer_key: string[];
  explanation: string;
}

export interface QuizResponse {
  workspace_id: string;
  concept_id: string;
  mode: "quiz";
  difficulty: string;
  questions: QuizQuestion[];
}

// ── Micro-lessons ─────────────────────────────────────────────────────────────
export interface MicroLesson {
  id: string;
  title: string;
  content: string;
  key_points: string[];
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface MicroLessonsResponse {
  workspace_id: string;
  concept_id: string;
  mode: "micro-lessons";
  difficulty: string;
  lessons: MicroLesson[];
  flashcards: Flashcard[];
}

// ── Tutor ─────────────────────────────────────────────────────────────────────
export interface TutorCitation {
  source: string;
  page: number;
  excerpt: string;
}

export interface TutorResponse {
  workspace_id: string;
  concept_id: string;
  mode: "tutor";
  difficulty: string;
  message_id: string;
  reply: string;
  citations: TutorCitation[];
  suggested_followups: string[];
}

export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
}

// ── Upload ────────────────────────────────────────────────────────────────────
export interface UploadResponse {
  workspace_id: string;
  status: string;
  concepts: Concept[];
  graph: Graph;
}

// ── Error ─────────────────────────────────────────────────────────────────────
export interface ApiError {
  error: { code: string; message: string; details?: string };
}
