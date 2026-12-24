import crypto from 'node:crypto';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import {
  AVAILABLE_MODELS,
  DEFAULT_MODEL,
  LYTHUYET_DIR,
  SERVER_GEMINI_API_KEY,
} from './config.mjs';
import { generateDemoExam, gradeEssayOffline } from './demoBank.mjs';
import {
  applyShuffling,
  gradeMcqQuestions,
  normalizeExamPoints,
  round2,
} from './examUtils.mjs';
import {
  generateExamWithGemini,
  gradeEssaysWithGemini,
  resolveApiKey,
  testAndListModels,
} from './geminiService.mjs';
import {
  extractDocumentBuffer,
  extractKeywords,
  loadBuiltinSources,
} from './pdfExtractor.mjs';
import {
  addHistoryAttempt,
  clearDraft,
  clearHistory,
  computeAnalytics,
  getDraft,
  getHistory,
  getUploadedSources,
  saveDraft,
  saveUploadedSources,
  stripSourceText,
} from './storage.mjs';

const IS_VERCEL = process.env.VERCEL === '1';

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IS_VERCEL ? 4.2 * 1024 * 1024 : 50 * 1024 * 1024 },
});

let builtinSources = [];
let loadPromise = null;

export async function ensureSourcesLoaded(force = false) {
  if (!force && builtinSources.length > 0) return builtinSources;
  if (!force && loadPromise) return loadPromise;

  loadPromise = loadBuiltinSources(force)
    .then((list) => {
      builtinSources = list;
      return list;
    })
    .finally(() => {
      loadPromise = null;
    });

  return loadPromise;
}

async function getAllLocalAndBuiltinSources() {
  await ensureSourcesLoaded();
  if (IS_VERCEL) return [...builtinSources];
  const uploaded = await getUploadedSources().catch(() => []);
  return [...builtinSources, ...uploaded];
}

// Ensure built-in NT532 sources are ready on cold start
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureSourcesLoaded();
    next();
  } catch (err) {
    console.error('[api] Lỗi nạp tài liệu mặc định:', err);
    next(err);
  }
});

// Config & Gemini health
app.get('/api/config', (_req, res) => {
  res.json({
    hasServerKey: Boolean(SERVER_GEMINI_API_KEY),
    defaultModel: DEFAULT_MODEL,
    availableModels: AVAILABLE_MODELS,
    lythuyetDir: IS_VERCEL ? 'Bundled (Vercel Serverless)' : LYTHUYET_DIR,
    builtinCount: builtinSources.length,
    isServerless: IS_VERCEL,
  });
});

app.post('/api/gemini/test', async (req, res) => {
  try {
    const apiKey = resolveApiKey(req);
    const result = await testAndListModels(apiKey);
    res.json(result);
  } catch (err) {
    res.status(400).json({ connected: false, error: err.message });
  }
});

// Built-in & local uploaded sources
app.get('/api/sources', async (req, res) => {
  try {
    const includeText = req.query.includeText === 'true';
    const all = await getAllLocalAndBuiltinSources();
    res.json({
      sources: includeText ? all : all.map(stripSourceText),
      totalCount: all.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/sources/:id', async (req, res) => {
  try {
    const all = await getAllLocalAndBuiltinSources();
    const found = all.find((s) => s.id === req.params.id);
    if (!found) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu.' });
    }
    res.json({ source: found });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sources/reindex', async (_req, res) => {
  try {
    if (IS_VERCEL) {
      return res.json({
        message: `Đang chạy trên Vercel Serverless — sử dụng ${builtinSources.length} tài liệu NT532 đã đóng gói sẵn.`,
        sources: builtinSources.map(stripSourceText),
      });
    }
    await ensureSourcesLoaded(true);
    const all = await getAllLocalAndBuiltinSources();
    res.json({
      message: `Đã quét và cập nhật lại ${builtinSources.length} tài liệu mặc định từ LyThuyet.`,
      sources: all.map(stripSourceText),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stateless in-memory extraction endpoint (works identically on Vercel & Local)
app.post('/api/sources/extract', upload.array('files', 20), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 tệp (.pdf, .docx, .md, .txt).' });
    }

    const created = [];
    const errors = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      try {
        const decodedName = Buffer.from(file.originalname, 'latin1').toString('utf8');
        const safeName = decodedName.includes('\uFFFD') ? file.originalname : decodedName;
        const extracted = await extractDocumentBuffer(file.buffer, safeName);
        if (!extracted.text || extracted.text.trim().length < 10) {
          errors.push(`${safeName}: Không trích xuất được văn bản (có thể là PDF chỉ chứa ảnh scan).`);
          continue;
        }
        const entry = {
          id: `upload-${crypto.randomUUID().slice(0, 8)}`,
          filename: safeName,
          name: safeName,
          order: 100 + i,
          chapterLabel: 'Tải lên',
          chapterTitle: safeName.replace(/\.[^.]+$/, ''),
          topicTag: 'Tài liệu ngoài',
          fileType: extracted.fileType,
          size: file.size,
          pageCount: extracted.pageCount,
          wordCount: extracted.wordCount,
          charCount: extracted.text.length,
          keywords: extractKeywords(extracted.text, 12),
          preview: extracted.text.slice(0, 420).replace(/\s+/g, ' ').trim(),
          text: extracted.text,
          usedFallback: false,
          isBuiltin: false,
          uploadedAt: new Date().toISOString(),
        };
        created.push(entry);
      } catch (err) {
        errors.push(`${file.originalname}: ${err.message}`);
      }
    }

    if (created.length === 0 && errors.length > 0) {
      return res.status(400).json({ error: errors.join(' | '), errors });
    }

    res.json({ created, errors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Legacy local disk upload endpoint (kept for local compatibility)
app.post('/api/sources/upload', upload.array('files', 20), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 tệp (.pdf, .docx, .md, .txt).' });
    }

    const uploaded = IS_VERCEL ? [] : await getUploadedSources().catch(() => []);
    const created = [];
    const errors = [];

    for (const file of files) {
      try {
        const decodedName = Buffer.from(file.originalname, 'latin1').toString('utf8');
        const safeName = decodedName.includes('\uFFFD') ? file.originalname : decodedName;
        const extracted = await extractDocumentBuffer(file.buffer, safeName);
        if (!extracted.text || extracted.text.trim().length < 10) {
          errors.push(`${safeName}: Không trích xuất được văn bản (có thể là PDF chỉ chứa ảnh scan).`);
          continue;
        }
        const entry = {
          id: `upload-${crypto.randomUUID().slice(0, 8)}`,
          filename: safeName,
          name: safeName,
          order: 100 + uploaded.length + created.length,
          chapterLabel: 'Tải lên',
          chapterTitle: safeName.replace(/\.[^.]+$/, ''),
          topicTag: 'Tài liệu ngoài',
          fileType: extracted.fileType,
          size: file.size,
          pageCount: extracted.pageCount,
          wordCount: extracted.wordCount,
          charCount: extracted.text.length,
          keywords: extractKeywords(extracted.text, 12),
          preview: extracted.text.slice(0, 420).replace(/\s+/g, ' ').trim(),
          text: extracted.text,
          usedFallback: false,
          isBuiltin: false,
          uploadedAt: new Date().toISOString(),
        };
        uploaded.push(entry);
        created.push(IS_VERCEL ? entry : stripSourceText(entry));
      } catch (err) {
        errors.push(`${file.originalname}: ${err.message}`);
      }
    }

    if (!IS_VERCEL && created.length > 0) {
      await saveUploadedSources(uploaded);
    }

    if (created.length === 0 && errors.length > 0) {
      return res.status(400).json({ error: errors.join(' | '), errors });
    }

    res.json({ created, errors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/sources/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (builtinSources.some((s) => s.id === id)) {
      return res.status(400).json({ error: 'Không thể xóa tài liệu bài giảng NT532 mặc định.' });
    }
    if (IS_VERCEL) {
      return res.json({ deletedId: id });
    }
    const uploaded = await getUploadedSources();
    const next = uploaded.filter((s) => s.id !== id);
    if (next.length === uploaded.length) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu để xóa.' });
    }
    await saveUploadedSources(next);
    res.json({ deletedId: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Friendly 405 handlers when someone navigates directly to POST endpoints via browser GET
app.get('/api/exams/generate', (_req, res) => {
  res.status(405).json({
    error: 'Endpoint này chỉ hỗ trợ phương thức POST từ giao diện Exam Studio.',
  });
});

app.get('/api/exams/grade', (_req, res) => {
  res.status(405).json({
    error: 'Endpoint này chỉ hỗ trợ phương thức POST từ giao diện Exam Studio.',
  });
});

// Exam generation (stateless: accepts both built-in sourceIds & client customSources)
app.post('/api/exams/generate', async (req, res) => {
  try {
    const config = req.body || {};
    const serverSources = await getAllLocalAndBuiltinSources();
    const requestedIds = Array.isArray(config.sourceIds) ? config.sourceIds : [];
    const clientCustom = Array.isArray(config.customSources)
      ? config.customSources.filter((s) => s && s.id && typeof s.text === 'string' && s.text.trim())
      : [];

    const sourceMap = new Map();
    for (const s of serverSources) {
      sourceMap.set(s.id, s);
    }
    for (const c of clientCustom) {
      sourceMap.set(c.id, {
        ...c,
        isBuiltin: false,
        chapterTitle: c.chapterTitle || c.name || 'Tài liệu tải lên',
      });
    }

    const selectedSources =
      requestedIds.length > 0
        ? requestedIds.map((id) => sourceMap.get(id)).filter(Boolean)
        : [...sourceMap.values()];

    if (selectedSources.length === 0) {
      return res.status(400).json({ error: 'Vui lòng chọn ít nhất 1 tài liệu nguồn để tạo đề.' });
    }

    const mcqCount = Number(config.mcqCount ?? 6);
    const essayCount = Number(config.essayCount ?? 2);
    if (mcqCount <= 0 && essayCount <= 0) {
      return res.status(400).json({ error: 'Đề kiểm tra phải có ít nhất 1 câu trắc nghiệm hoặc tự luận.' });
    }

    const apiKey = resolveApiKey(req);
    const useDemo = Boolean(config.useDemo) || !apiKey;
    const model = config.model || DEFAULT_MODEL;

    let rawExam;
    if (useDemo) {
      rawExam = generateDemoExam(config, selectedSources);
      if (!config.useDemo && !apiKey) {
        rawExam.warnings = [
          'Chưa cấu hình Gemini API Key nên hệ thống sử dụng Ngân hàng Demo NT532 (Offline). Bạn có thể nhập API Key ở nút Cài đặt hoặc cấu hình biến môi trường GEMINI_API_KEY trên Vercel.',
          ...(rawExam.warnings || []),
        ];
      }
    } else {
      rawExam = await generateExamWithGemini({
        apiKey,
        model,
        sources: selectedSources,
        config,
      });
    }

    if (rawExam.mcqQuestions.length === 0 && rawExam.essayQuestions.length === 0) {
      return res.status(500).json({ error: 'Không tạo được câu hỏi nào. Vui lòng thử lại.' });
    }

    const shuffled = applyShuffling(rawExam, {
      shuffleQuestions: config.shuffleQuestions !== false,
      shuffleOptions: config.shuffleOptions !== false,
    });
    const normalized = normalizeExamPoints(shuffled, config.mcqWeightPercent ?? 60);

    const exam = {
      id: `exam-${crypto.randomUUID().slice(0, 8)}`,
      ...normalized,
      configSnapshot: {
        mcqWeightPercent: Number(config.mcqWeightPercent ?? 60),
        shuffleQuestions: config.shuffleQuestions !== false,
        shuffleOptions: config.shuffleOptions !== false,
        durationMinutes: Number(config.durationMinutes || 30),
        difficulty: config.difficulty || 'mixed',
      },
    };

    res.json({ exam });
  } catch (err) {
    console.error('[generate] Error:', err);
    res.status(err?.statusCode || 500).json({ error: err.message });
  }
});

// Exam grading (stateless on Vercel; also persists locally when running on Node)
app.post('/api/exams/grade', async (req, res) => {
  try {
    const {
      exam,
      mcqAnswers = {},
      essayAnswers = {},
      timeSpentSeconds = 0,
      mode = 'student',
      useDemo = false,
      model = DEFAULT_MODEL,
    } = req.body || {};

    if (!exam || (!Array.isArray(exam.mcqQuestions) && !Array.isArray(exam.essayQuestions))) {
      return res.status(400).json({ error: 'Thiếu dữ liệu đề thi để chấm điểm.' });
    }

    const mcqGrade = gradeMcqQuestions(exam.mcqQuestions || [], mcqAnswers);

    const apiKey = resolveApiKey(req);
    const shouldUseGeminiForEssay =
      !useDemo && Boolean(apiKey) && Array.isArray(exam.essayQuestions) && exam.essayQuestions.length > 0;

    let essayResults = [];
    let gradingWarning = null;
    let essayGraderLabel = 'Barem từ khóa Offline';

    if (shouldUseGeminiForEssay) {
      const graded = await gradeEssaysWithGemini({
        apiKey,
        model,
        essayQuestions: exam.essayQuestions,
        essayAnswers,
      });
      essayResults = graded.essayResults;
      gradingWarning = graded.warning;
      essayGraderLabel = graded.usedFallback
        ? 'Barem từ khóa Offline (Fallback)'
        : `Google ${model} (Chấm theo từng ý)`;
    } else {
      essayResults = (exam.essayQuestions || []).map((q) =>
        gradeEssayOffline(q, essayAnswers?.[q.id] || '')
      );
    }

    const essayScore = round2(essayResults.reduce((sum, r) => sum + Number(r.earnedPoints || 0), 0));
    const essayMax = round2(essayResults.reduce((sum, r) => sum + Number(r.maxPoints || 0), 0));
    const totalScore = Math.min(10, round2(mcqGrade.mcqScore + essayScore));
    const maxScore = round2(mcqGrade.mcqMax + essayMax) || 10;

    const attempt = {
      attemptId: `att-${crypto.randomUUID().slice(0, 8)}`,
      submittedAt: new Date().toISOString(),
      mode,
      examTitle: exam.title || 'Bài kiểm tra NT532',
      examType: exam.examType || 'regular',
      totalScore,
      maxScore,
      mcqScore: mcqGrade.mcqScore,
      mcqMax: mcqGrade.mcqMax,
      essayScore,
      essayMax,
      timeSpentSeconds: Number(timeSpentSeconds || 0),
      sourceIds: exam.sourceIds || [],
      engineLabel: exam.engineLabel || 'NT532',
      essayGraderLabel,
      gradingWarning,
      exam,
      result: {
        mcqScore: mcqGrade.mcqScore,
        mcqMax: mcqGrade.mcqMax,
        mcqCorrectCount: mcqGrade.correctCount,
        mcqTotalCount: mcqGrade.totalCount,
        mcqResults: mcqGrade.mcqResults,
        essayScore,
        essayMax,
        essayResults,
        gradingWarning,
        essayGraderLabel,
      },
    };

    let analytics = null;
    if (!IS_VERCEL) {
      try {
        await addHistoryAttempt(attempt);
        await clearDraft();
        const allSources = await getAllLocalAndBuiltinSources();
        const history = await getHistory();
        analytics = computeAnalytics(allSources, history);
      } catch (err) {
        console.warn('[grade] Không thể lưu lịch sử cục bộ:', err.message);
      }
    }

    res.json({ attempt, analytics });
  } catch (err) {
    console.error('[grade] Error:', err);
    res.status(err?.statusCode || 500).json({ error: err.message });
  }
});

// Draft auto-save (local fallback; primary persistence lives in browser localStorage)
app.get('/api/draft', async (_req, res) => {
  if (IS_VERCEL) return res.json({ draft: null });
  try {
    const draft = await getDraft();
    res.json({ draft });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/draft', async (req, res) => {
  if (IS_VERCEL) return res.json({ draft: req.body?.draft || null });
  try {
    const saved = await saveDraft(req.body?.draft || null);
    res.json({ draft: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/draft', async (_req, res) => {
  if (IS_VERCEL) return res.json({ cleared: true });
  try {
    await clearDraft();
    res.json({ cleared: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Analytics & History (local only; Vercel computes directly on client from localStorage)
app.get('/api/analytics', async (_req, res) => {
  try {
    const allSources = await getAllLocalAndBuiltinSources();
    const history = IS_VERCEL ? [] : await getHistory().catch(() => []);
    res.json(computeAnalytics(allSources, history));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/history/:attemptId', async (req, res) => {
  if (IS_VERCEL) {
    return res.status(404).json({ error: 'Trên Vercel lịch sử bài làm được lưu cục bộ tại trình duyệt.' });
  }
  try {
    const history = await getHistory();
    const found = history.find((a) => a.attemptId === req.params.attemptId);
    if (!found) {
      return res.status(404).json({ error: 'Không tìm thấy lịch sử bài làm này.' });
    }
    res.json({ attempt: found });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/history', async (_req, res) => {
  try {
    if (!IS_VERCEL) {
      await clearHistory();
    }
    const allSources = await getAllLocalAndBuiltinSources();
    res.json(computeAnalytics(allSources, []));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default app;
