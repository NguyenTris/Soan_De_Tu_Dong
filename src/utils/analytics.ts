import type {
  AnalyticsData,
  AttemptRecord,
  SourceAnalyticsItem,
  SourceDocument,
} from '../types';

export function computeAnalytics(
  allSources: SourceDocument[],
  history: AttemptRecord[]
): AnalyticsData {
  const statsBySource = new Map<
    string,
    {
      sourceId: string;
      chapterLabel: string;
      chapterTitle: string;
      topicTag: string;
      isBuiltin: boolean;
      attemptedQuestions: number;
      mcqCorrect: number;
      mcqTotal: number;
      essayTotal: number;
      earnedPoints: number;
      possiblePoints: number;
      attemptsSeen: Set<string>;
      lastTestedAt: string | null;
    }
  >();

  for (const src of allSources) {
    statsBySource.set(src.id, {
      sourceId: src.id,
      chapterLabel: src.chapterLabel || (src.isBuiltin ? 'NT532' : 'Tải lên'),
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
    for (const r of attempt.result?.mcqResults || []) {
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

    for (const r of attempt.result?.essayResults || []) {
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

  const bySource: SourceAnalyticsItem[] = allSources.map((src) => {
    const b = statsBySource.get(src.id)!;
    const hasData = b.possiblePoints > 0;
    const masteryPercent = hasData
      ? Math.max(0, Math.min(100, Math.round((b.earnedPoints / b.possiblePoints) * 100)))
      : null;

    let status: SourceAnalyticsItem['status'] = 'untested';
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

  const overallMasteryPercent =
    totalSources > 0
      ? Math.round(
          bySource.reduce((sum, item) => sum + (item.masteryPercent ?? 0), 0) / totalSources
        )
      : 0;

  const testedMasteryPercent =
    testedSources.length > 0
      ? Math.round(
          testedSources.reduce((sum, item) => sum + (item.masteryPercent ?? 0), 0) /
            testedSources.length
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
    history: history.map((a) => ({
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
    })),
  };
}
