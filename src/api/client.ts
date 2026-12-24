import type {
  AnalyticsData,
  AttemptRecord,
  Exam,
  ExamConfig,
  ExamDraft,
  ModelInfo,
  ServerConfig,
  SourceDocument,
  UserRole,
} from '../types';

const STORAGE_API_KEY = 'nt532_gemini_api_key';

export function getSavedApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_API_KEY) || '';
  } catch {
    return '';
  }
}

export function setSavedApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(STORAGE_API_KEY, trimmed);
    } else {
      localStorage.removeItem(STORAGE_API_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function buildHeaders(extra?: Record<string, string>, customApiKey?: string): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const key = (customApiKey !== undefined ? customApiKey : getSavedApiKey()).trim();
  if (key) {
    headers['x-gemini-api-key'] = key;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Lỗi máy chủ (HTTP ${res.status})`);
  }
  return data as T;
}

export async function fetchConfig(): Promise<ServerConfig> {
  const res = await fetch('/api/config');
  return handleResponse<ServerConfig>(res);
}

export async function testGeminiConnection(apiKeyOverride?: string): Promise<{
  connected: boolean;
  models: ModelInfo[];
  error?: string;
}> {
  const res = await fetch('/api/gemini/test', {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }, apiKeyOverride),
  });
  return handleResponse(res);
}

export async function fetchSources(): Promise<SourceDocument[]> {
  const res = await fetch('/api/sources');
  const data = await handleResponse<{ sources: SourceDocument[] }>(res);
  return data.sources;
}

export async function fetchSourceDetail(id: string): Promise<SourceDocument> {
  const res = await fetch(`/api/sources/${encodeURIComponent(id)}`);
  const data = await handleResponse<{ source: SourceDocument }>(res);
  return data.source;
}

export async function reindexBuiltinSources(): Promise<{
  message: string;
  sources: SourceDocument[];
}> {
  const res = await fetch('/api/sources/reindex', { method: 'POST' });
  return handleResponse(res);
}

export async function uploadSources(files: File[]): Promise<{
  created: SourceDocument[];
  errors: string[];
}> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  const res = await fetch('/api/sources/upload', {
    method: 'POST',
    body: formData,
  });
  return handleResponse(res);
}

export async function deleteSource(id: string): Promise<{ deletedId: string }> {
  const res = await fetch(`/api/sources/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export async function generateExam(config: ExamConfig): Promise<Exam> {
  const res = await fetch('/api/exams/generate', {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(config),
  });
  const data = await handleResponse<{ exam: Exam }>(res);
  return data.exam;
}

export async function gradeExam(payload: {
  exam: Exam;
  mcqAnswers: Record<string, string>;
  essayAnswers: Record<string, string>;
  timeSpentSeconds: number;
  mode: UserRole;
  useDemo: boolean;
  model: string;
}): Promise<{ attempt: AttemptRecord; analytics: AnalyticsData }> {
  const res = await fetch('/api/exams/grade', {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function fetchDraft(): Promise<ExamDraft | null> {
  const res = await fetch('/api/draft');
  const data = await handleResponse<{ draft: ExamDraft | null }>(res);
  return data.draft;
}

export async function saveDraftRemote(draft: ExamDraft): Promise<ExamDraft | null> {
  const res = await fetch('/api/draft', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ draft }),
  });
  const data = await handleResponse<{ draft: ExamDraft | null }>(res);
  return data.draft;
}

export async function clearDraftRemote(): Promise<void> {
  await fetch('/api/draft', { method: 'DELETE' });
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  const res = await fetch('/api/analytics');
  return handleResponse<AnalyticsData>(res);
}

export async function fetchHistoryAttempt(attemptId: string): Promise<AttemptRecord> {
  const res = await fetch(`/api/history/${encodeURIComponent(attemptId)}`);
  const data = await handleResponse<{ attempt: AttemptRecord }>(res);
  return data.attempt;
}

export async function resetAnalyticsHistory(): Promise<AnalyticsData> {
  const res = await fetch('/api/history', { method: 'DELETE' });
  return handleResponse<AnalyticsData>(res);
}
