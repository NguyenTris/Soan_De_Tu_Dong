const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function distributeTotal(total, count) {
  if (count <= 0) return [];
  const totalCents = Math.round(total * 100);
  const baseCents = Math.floor(totalCents / count);
  const remainder = totalCents - baseCents * count;
  return Array.from({ length: count }, (_, idx) => {
    const cents = baseCents + (idx >= count - remainder ? 1 : 0);
    return cents / 100;
  });
}

export function normalizeExamPoints(exam, mcqWeightPercent = 60) {
  const mcqQuestions = Array.isArray(exam.mcqQuestions) ? exam.mcqQuestions : [];
  const essayQuestions = Array.isArray(exam.essayQuestions) ? exam.essayQuestions : [];

  const hasMcq = mcqQuestions.length > 0;
  const hasEssay = essayQuestions.length > 0;

  let mcqTotal = 0;
  let essayTotal = 0;

  if (hasMcq && hasEssay) {
    const clampedWeight = Math.max(10, Math.min(90, Number(mcqWeightPercent) || 60));
    mcqTotal = round2((10 * clampedWeight) / 100);
    essayTotal = round2(10 - mcqTotal);
  } else if (hasMcq) {
    mcqTotal = 10;
  } else if (hasEssay) {
    essayTotal = 10;
  }

  const mcqPointList = distributeTotal(mcqTotal, mcqQuestions.length);
  const essayPointList = distributeTotal(essayTotal, essayQuestions.length);

  const normalizedMcq = mcqQuestions.map((q, idx) => ({
    ...q,
    id: q.id || `mcq-${idx + 1}`,
    order: idx + 1,
    maxPoints: mcqPointList[idx],
    options: (q.options || []).slice(0, 4).map((opt, optIdx) => ({
      ...opt,
      key: OPTION_KEYS[optIdx] || opt.key,
    })),
  }));

  const normalizedEssay = essayQuestions.map((q, idx) => {
    const qMax = essayPointList[idx];
    const rawRubric = Array.isArray(q.rubric) && q.rubric.length > 0
      ? q.rubric
      : [
          {
            id: `r-${idx + 1}-1`,
            criterion: 'Trình bày đúng bản chất và khái niệm cốt lõi theo tài liệu.',
            weightRatio: 0.5,
            expectedKeywords: [],
          },
          {
            id: `r-${idx + 1}-2`,
            criterion: 'Phân tích, giải thích cơ chế hoặc dẫn chứng/công thức chính xác.',
            weightRatio: 0.5,
            expectedKeywords: [],
          },
        ];

    const ratioSum = rawRubric.reduce(
      (sum, item) => sum + (Number(item.weightRatio) > 0 ? Number(item.weightRatio) : 1),
      0
    );

    let assignedCents = 0;
    const totalCents = Math.round(qMax * 100);
    const rubric = rawRubric.map((item, rIdx) => {
      const normalizedRatio =
        (Number(item.weightRatio) > 0 ? Number(item.weightRatio) : 1) / (ratioSum || 1);
      let cents;
      if (rIdx === rawRubric.length - 1) {
        cents = Math.max(0, totalCents - assignedCents);
      } else {
        cents = Math.round(totalCents * normalizedRatio);
        assignedCents += cents;
      }
      return {
        id: item.id || `r-${idx + 1}-${rIdx + 1}`,
        criterion: item.criterion,
        weightRatio: Number(normalizedRatio.toFixed(4)),
        points: cents / 100,
        expectedKeywords: Array.isArray(item.expectedKeywords) ? item.expectedKeywords : [],
      };
    });

    return {
      ...q,
      id: q.id || `essay-${idx + 1}`,
      order: idx + 1,
      maxPoints: qMax,
      rubric,
    };
  });

  return {
    ...exam,
    maxScore: 10,
    mcqTotalPoints: round2(mcqTotal),
    essayTotalPoints: round2(essayTotal),
    mcqQuestions: normalizedMcq,
    essayQuestions: normalizedEssay,
  };
}

export function applyShuffling(exam, { shuffleQuestions = true, shuffleOptions = true } = {}) {
  let mcqQuestions = [...(exam.mcqQuestions || [])];
  let essayQuestions = [...(exam.essayQuestions || [])];

  if (shuffleQuestions) {
    mcqQuestions = shuffleArray(mcqQuestions);
    essayQuestions = shuffleArray(essayQuestions);
  }

  mcqQuestions = mcqQuestions.map((q, idx) => {
    const rawOptions = shuffleOptions ? shuffleArray(q.options || []) : [...(q.options || [])];
    const options = rawOptions.map((opt, optIdx) => ({
      ...opt,
      key: OPTION_KEYS[optIdx],
    }));
    return {
      ...q,
      order: idx + 1,
      options,
    };
  });

  essayQuestions = essayQuestions.map((q, idx) => ({
    ...q,
    order: idx + 1,
  }));

  return {
    ...exam,
    mcqQuestions,
    essayQuestions,
  };
}

export function gradeMcqQuestions(mcqQuestions = [], mcqAnswers = {}) {
  let score = 0;
  let maxScore = 0;
  let correctCount = 0;

  const mcqResults = mcqQuestions.map((q) => {
    const selectedKey = mcqAnswers?.[q.id] || null;
    const correctOption = (q.options || []).find((opt) => opt.isCorrect) || q.options?.[0];
    const correctKey = correctOption?.key || 'A';
    const isCorrect = selectedKey !== null && selectedKey === correctKey;
    const earnedPoints = isCorrect ? Number(q.maxPoints || 0) : 0;

    score += earnedPoints;
    maxScore += Number(q.maxPoints || 0);
    if (isCorrect) correctCount += 1;

    return {
      questionId: q.id,
      order: q.order,
      sourceId: q.sourceId,
      topicName: q.topicName,
      question: q.question,
      selectedKey,
      correctKey,
      isCorrect,
      isUnanswered: selectedKey === null,
      earnedPoints: round2(earnedPoints),
      maxPoints: round2(q.maxPoints || 0),
      conceptSummary: q.conceptSummary || '',
      options: (q.options || []).map((opt) => ({
        key: opt.key,
        text: opt.text,
        isCorrect: Boolean(opt.isCorrect),
        isSelected: opt.key === selectedKey,
        explanation: opt.explanation || '',
      })),
    };
  });

  return {
    mcqScore: round2(score),
    mcqMax: round2(maxScore),
    correctCount,
    totalCount: mcqQuestions.length,
    mcqResults,
  };
}
