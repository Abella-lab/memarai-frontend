import { API_BASE_URL } from "@/lib/constants";
import type {
  AuthResponse,
  FullWorkspace,
  MicroLessonsResponse,
  QuizResponse,
  StoryResponse,
  TutorMessage,
  TutorResponse,
  UploadResponse,
  WorkspaceSummary,
  ProgressMap,
  Graph,
} from "@/types/api";

// ── Token helpers ─────────────────────────────────────────────────────────────

function getToken(): string | null {
  try {
    const raw = localStorage.getItem("memarai-auth");
    if (!raw) return null;
    return JSON.parse(raw)?.state?.token ?? null;
  } catch {
    return null;
  }
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}`, ...extra } : extra;
}

// ── Base fetchers ─────────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    headers: authHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: res.statusText } }));
    throw new Error(err?.error?.message ?? err?.detail ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: res.statusText } }));
    throw new Error(err?.error?.message ?? err?.detail ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function upload<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: res.statusText } }));
    throw new Error(err?.error?.message ?? err?.detail ?? `Upload failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (name: string, email: string, password: string) =>
    post<AuthResponse>("/auth/register", { name, email, password }),
  login: (email: string, password: string) =>
    post<AuthResponse>("/auth/login", { email, password }),
};

// ── Workspace ─────────────────────────────────────────────────────────────────

export const workspaceApi = {
  list: () => get<{ workspaces: WorkspaceSummary[] }>("/workspace"),
  create: (name: string, subject: string) =>
    post<{ workspace: WorkspaceSummary }>("/workspace", { name, subject }),
  getFull: (workspaceId: string) =>
    get<FullWorkspace>(`/workspace/${workspaceId}/full`),
  getStatus: (workspaceId: string) =>
    get<{ workspace_id: string; status: string; progress: number }>(`/workspace/${workspaceId}/status`),
  getGraph: (workspaceId: string) =>
    get<{ workspace_id: string; graph: Graph }>(`/workspace/${workspaceId}/graph`),
  upload: (workspaceId: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return upload<UploadResponse>(`/workspace/${workspaceId}/upload`, fd);
  },
};

// ── Progress ──────────────────────────────────────────────────────────────────

export const progressApi = {
  get: (workspaceId: string) =>
    get<ProgressMap>(`/workspace/${workspaceId}/progress`),
  update: (workspaceId: string, conceptId: string, status: string, lastMode?: string, score?: number) =>
    post<unknown>(`/workspace/${workspaceId}/progress`, {
      concept_id: conceptId,
      status,
      last_mode: lastMode,
      score,
    }),
};

// ── Learning modes ────────────────────────────────────────────────────────────

export const learningApi = {
  story: (workspaceId: string, conceptId: string) =>
    post<StoryResponse>(`/workspace/${workspaceId}/story`, { concept_id: conceptId }),
  quiz: (workspaceId: string, conceptId: string) =>
    post<QuizResponse>(`/workspace/${workspaceId}/quiz`, { concept_id: conceptId }),
  microLessons: (workspaceId: string, conceptId: string) =>
    post<MicroLessonsResponse>(`/workspace/${workspaceId}/micro-lessons`, { concept_id: conceptId }),
  tutor: (workspaceId: string, conceptId: string, message: string, history: TutorMessage[]) =>
    post<TutorResponse>(`/workspace/${workspaceId}/tutor`, { concept_id: conceptId, message, history }),
};

// ── Legacy helpers (used by existing components) ──────────────────────────────
export async function apiGet<T>(path: string): Promise<T> { return get<T>(path); }
export async function apiPost<T>(path: string, body: unknown): Promise<T> { return post<T>(path, body); }
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> { return upload<T>(path, formData); }
