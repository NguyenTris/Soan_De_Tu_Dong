import type {
  AnalyticsData,
  AttemptRecord,
  Exam,
  ExamConfig,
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

function buildHeaders(
  extra?: Record<string, string>,
  customApiKey?: string
): Record<string, string> {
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
    throw new Error(
      (data as { error?: string }).error || `Lỗi máy chủ (HTTP ${res.status})`
    );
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

function extractClientKeywords(text: string, limit = 10): string[] {
  const counts = new Map<string, number>();
  const tokens = text
    .toLowerCase()
    .match(/[a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ-]{3,}/gi);
  if (!tokens) return [];
  const skip = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'của', 'các', 'và', 'là', 'trong', 'cho', 'với', 'được', 'một', 'không']);
  for (const raw of tokens) {
    const t = raw.toLowerCase().replace(/^-+|-+$/g, '');
    if (t.length < 3 || t.length > 26 || /^\d+$/.test(t) || skip.has(t)) continue;
    counts.set(t, (counts.get(t) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

export async function extractUploadedFiles(files: File[]): Promise<{
  created: SourceDocument[];
  errors: string[];
}> {
  const created: SourceDocument[] = [];
  const errors: string[] = [];
  const serverFiles: File[] = [];

  // Read .md and .txt directly in the browser to avoid payload limits on Vercel
  for (const file of files) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.md') || lower.endsWith('.txt')) {
      try {
        const text = (await file.text()).replace(/\r\n/g, '\n').trim();
        if (text.length < 10) {
          errors.push(`${file.name}: Nội dung quá ngắn hoặc rỗng.`);
          continue;
        }
        const words = text.split(/\s+/).filter(Boolean).length;
        created.push({
          id: `upload-${Math.random().toString(36).slice(2, 10)}`,
          filename: file.name,
          name: file.name,
          order: 100 + created.length,
          chapterLabel: 'Tải lên',
          chapterTitle: file.name.replace(/\.[^.]+$/, ''),
          topicTag: 'Tài liệu ngoài',
          fileType: lower.endsWith('.md') ? 'md' : 'txt',
          size: file.size,
          pageCount: Math.max(1, Math.ceil(words / 350)),
          wordCount: words,
          charCount: text.length,
          keywords: extractClientKeywords(text),
          preview: text.slice(0, 420).replace(/\s+/g, ' ').trim(),
          text,
          isBuiltin: false,
          uploadedAt: new Date().toISOString(),
        });
      } catch (err) {
        errors.push(`${file.name}: ${(err as Error).message}`);
      }
    } else if (lower.endsWith('.pdf') || lower.endsWith('.docx')) {
      serverFiles.push(file);
    } else {
      errors.push(`${file.name}: Định dạng chưa hỗ trợ (chỉ nhận .pdf, .docx, .md, .txt).`);
    }
  }

  if (serverFiles.length > 0) {
    const formData = new FormData();
    for (const file of serverFiles) {
      formData.append('files', file);
    }
    const res = await fetch('/api/sources/extract', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      errors.push(
        (data as { error?: string }).error ||
          `Không trích xuất được tệp PDF/DOCX (HTTP ${res.status}). Lưu ý trên Vercel mỗi tệp nên dưới 4 MB.`
      );
    } else {
      const serverData = data as { created?: SourceDocument[]; errors?: string[] };
      if (Array.isArray(serverData.created)) created.push(...serverData.created);
      if (Array.isArray(serverData.errors)) errors.push(...serverData.errors);
    }
  }

  return { created, errors };
}

export async function generateExam(
  config: ExamConfig,
  customSources: SourceDocument[] = []
): Promise<Exam> {
  const selectedCustom = customSources
    .filter((s) => config.sourceIds.includes(s.id) && s.text)
    .map((s) => ({
      id: s.id,
      name: s.name,
      chapterTitle: s.chapterTitle,
      text: s.text,
    }));

  const res = await fetch('/api/exams/generate', {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      ...config,
      customSources: selectedCustom,
    }),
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
}): Promise<{ attempt: AttemptRecord; analytics: AnalyticsData | null }> {
  const res = await fetch('/api/exams/grade', {
    method: 'POST',
    headers: buildHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}
