import type { AttemptRecord, ExamDraft, SourceDocument, UserRole } from '../types';

const KEYS = {
  customSources: 'nt532_custom_sources_v1',
  draft: 'nt532_draft_v1',
  history: 'nt532_history_v1',
  settings: 'nt532_settings_v1',
} as const;

export interface LocalSettings {
  selectedModel: string;
  useDemo: boolean;
  role: UserRole;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadCustomSources(): SourceDocument[] {
  const list = readJson<SourceDocument[]>(KEYS.customSources, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomSources(list: SourceDocument[]): boolean {
  return writeJson(KEYS.customSources, list);
}

export function loadDraftLocal(): ExamDraft | null {
  return readJson<ExamDraft | null>(KEYS.draft, null);
}

export function saveDraftLocal(draft: ExamDraft | null): void {
  if (!draft) {
    try {
      localStorage.removeItem(KEYS.draft);
    } catch {
      // ignore
    }
    return;
  }
  writeJson(KEYS.draft, { ...draft, updatedAt: new Date().toISOString() });
}

export function loadHistoryLocal(): AttemptRecord[] {
  const list = readJson<AttemptRecord[]>(KEYS.history, []);
  return Array.isArray(list) ? list : [];
}

export function saveHistoryLocal(list: AttemptRecord[]): void {
  writeJson(KEYS.history, list.slice(0, 50));
}

export function loadSettingsLocal(): LocalSettings {
  return readJson<LocalSettings>(KEYS.settings, {
    selectedModel: 'gemini-2.5-flash',
    useDemo: true,
    role: 'student',
  });
}

export function saveSettingsLocal(settings: LocalSettings): void {
  writeJson(KEYS.settings, settings);
}

export interface StudyBackupPayload {
  version: 1;
  exportedAt: string;
  history: AttemptRecord[];
  customSources: SourceDocument[];
}

export function exportStudyBackup(history: AttemptRecord[], customSources: SourceDocument[]): void {
  const payload: StudyBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    history,
    customSources,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `nt532-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parseStudyBackupFile(file: File): Promise<StudyBackupPayload> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<StudyBackupPayload>;
  if (!parsed || (!Array.isArray(parsed.history) && !Array.isArray(parsed.customSources))) {
    throw new Error('File sao lưu JSON không đúng định dạng NT532 Exam Studio.');
  }
  return {
    version: 1,
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    history: Array.isArray(parsed.history) ? parsed.history : [],
    customSources: Array.isArray(parsed.customSources) ? parsed.customSources : [],
  };
}
