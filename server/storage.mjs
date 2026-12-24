import fs from 'node:fs/promises';
import path from 'node:path';
import { DATA_DIR } from './config.mjs';

const UPLOADED_FILE = path.join(DATA_DIR, 'uploaded-sources.json');
const DRAFT_FILE = path.join(DATA_DIR, 'draft.json');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJsonFile(filePath, data) {
  await ensureDataDir();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getUploadedSources() {
  const list = await readJsonFile(UPLOADED_FILE, []);
  return Array.isArray(list) ? list : [];
}

export async function saveUploadedSources(list) {
  await writeJsonFile(UPLOADED_FILE, list);
}

export async function getDraft() {
  return readJsonFile(DRAFT_FILE, null);
}

export async function saveDraft(draft) {
  if (!draft) {
    await clearDraft();
    return null;
  }
  const payload = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(DRAFT_FILE, payload);
  return payload;
}

export async function clearDraft() {
  try {
    await fs.unlink(DRAFT_FILE);
  } catch {
    // ignore if missing
  }
}

export async function getHistory() {
  const list = await readJsonFile(HISTORY_FILE, []);
  return Array.isArray(list) ? list : [];
}

export async function addHistoryAttempt(attempt) {
  const history = await getHistory();
  history.unshift(attempt);
  await writeJsonFile(HISTORY_FILE, history.slice(0, 100));
  return attempt;
}

export async function clearHistory() {
  await writeJsonFile(HISTORY_FILE, []);
}

export function stripSourceText(source) {
  const { text, ...rest } = source;
  return {
    ...rest,
    preview: source.preview || String(text || '').slice(0, 420).replace(/\s+/g, ' ').trim(),
  };
}

export function computeAnalytics(allSources, history) {
  const statsBySource = new Map();

  for (const src of allSources) {
    statsBySource.set(src.id, {
      sourceId: src.id,
      chapterLabel: src.chapterLabel || 'Tải lên',
      chapterTitle: src.chapterTitle || src.name,
      topicTag: src.topicTag || 'Khác',
      isBuiltin: Boolean(src.isBuiltin),
      attemptedQuestions: 0,
      mcqCorrect: 0,
      mcqTotal: 0,
      essayTotal: 0,
      earnedPoints: 0,
      possiblePoints: 0,
      attemptsSeen: new Set(),
      lastTestedAt: null,
    });
  }

  for (const attempt of history) {
    const attemptDate = attempt.submittedAt;
    const mcqResults = attempt.result?.mcqResults || [];
    for (const r of mcqResults) {
      const bucket = statsBySource.get(r.sourceId);
      if (!bucket) continue;
      bucket.attemptedQuestions += 1;
      bucket.mcqTotal += 1;
      if (r.isCorrect) bucket.mcqCorrect += 1;
      bucket.earnedPoints += Number(r.earnedPoints || 0);
      bucket.possiblePoints += Number(r.maxPoints || 0);
      bucket.attemptsSeen.add(attempt.attemptId);
      if (!bucket.lastTestedAt || attemptDate > bucket.lastTestedAt) {
        bucket.lastTestedAt = attemptDate;
      }
    }

    const essayResults = attempt.result?.essayResults || [];
    for (const r of essayResults) {
      const bucket = statsBySource.get(r.sourceId);
      if (!bucket) continue;
      bucket.attemptedQuestions += 1;
      bucket.essayTotal += 1;
      bucket.earnedPoints += Number(r.earnedPoints || 0);
      bucket.possiblePoints += Number(r.maxPoints || 0);
      bucket.attemptsSeen.add(attempt.attemptId);
      if (!bucket.lastTestedAt || attemptDate > bucket.lastTestedAt) {
        bucket.lastTestedAt = attemptDate;
      }
    }
  }

  const bySource = allSources.map((src) => {
    const b = statsBySource.get(src.id);
    const hasData = b.possiblePoints > 0;
    const masteryPercent = hasData
      ? Math.max(0, Math.min(100, Math.round((b.earnedPoints / b.possiblePoints) * 100)))
      : null;

    let status = 'untested';
    if (masteryPercent !== null) {
      if (masteryPercent >= 80) status = 'strong';
      else if (masteryPercent >= 60) status = 'moderate';
      else status = 'weak';
    }

    return {
      sourceId: b.sourceId,
      chapterLabel: b.chapterLabel,
      chapterTitle: b.chapterTitle,
      topicTag: b.topicTag,
      isBuiltin: b.isBuiltin,
      attemptedQuestions: b.attemptedQuestions,
      mcqCorrect: b.mcqCorrect,
      mcqTotal: b.mcqTotal,
      essayTotal: b.essayTotal,
      earnedPoints: Number(b.earnedPoints.toFixed(2)),
      possiblePoints: Number(b.possiblePoints.toFixed(2)),
      attemptsCount: b.attemptsSeen.size,
      lastTestedAt: b.lastTestedAt,
      masteryPercent,
      status,
    };
  });

  const totalSources = bySource.length;
  const testedSources = bySource.filter((item) => item.masteryPercent !== null);
  const coveragePercent =
    totalSources > 0 ? Math.round((testedSources.length / totalSources) * 100) : 0;

  // Overall mastery across ENTIRE uploaded corpus (untested sources count as 0%)
  const overallMasteryPercent =
    totalSources > 0
      ? Math.round(
          bySource.reduce((sum, item) => sum + (item.masteryPercent ?? 0), 0) / totalSources
        )
      : 0;

  // Average mastery only among tested sources
  const testedMasteryPercent =
    testedSources.length > 0
      ? Math.round(
          testedSources.reduce((sum, item) => sum + item.masteryPercent, 0) / testedSources.length
        )
      : null;

  const averageScore =
    history.length > 0
      ? Number(
          (
            history.reduce((sum, a) => sum + Number(a.totalScore || 0), 0) / history.length
          ).toFixed(2)
        )
      : null;

  const weakSources = bySource.filter(
    (item) => item.status === 'weak' || item.status === 'untested'
  );

  const historySummary = history.map((a) => ({
    attemptId: a.attemptId,
    submittedAt: a.submittedAt,
    mode: a.mode,
    examTitle: a.examTitle,
    examType: a.examType,
    totalScore: a.totalScore,
    maxScore: a.maxScore,
    mcqScore: a.mcqScore,
    mcqMax: a.mcqMax,
    essayScore: a.essayScore,
    essayMax: a.essayMax,
    mcqCount: a.exam?.mcqQuestions?.length || 0,
    essayCount: a.exam?.essayQuestions?.length || 0,
    timeSpentSeconds: a.timeSpentSeconds,
    engineLabel: a.engineLabel,
  }));

  return {
    totalSources,
    testedSourcesCount: testedSources.length,
    totalAttempts: history.length,
    coveragePercent,
    overallMasteryPercent,
    testedMasteryPercent,
    averageScore,
    strongCount: bySource.filter((i) => i.status === 'strong').length,
    moderateCount: bySource.filter((i) => i.status === 'moderate').length,
    weakCount: bySource.filter((i) => i.status === 'weak').length,
    untestedCount: bySource.filter((i) => i.status === 'untested').length,
    bySource,
    weakSources,
    history: historySummary,
  };
}
