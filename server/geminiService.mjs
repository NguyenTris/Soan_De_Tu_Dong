import { AVAILABLE_MODELS, DEFAULT_MODEL, SERVER_GEMINI_API_KEY } from './config.mjs';
import { gradeEssayOffline } from './demoBank.mjs';
import { round2 } from './examUtils.mjs';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export function resolveApiKey(req) {
  const headerKey = String(req.headers['x-gemini-api-key'] || '').trim();
  if (headerKey) return headerKey;
  return SERVER_GEMINI_API_KEY;
}

function stripJsonFences(text) {
  const trimmed = String(text || '').trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

function safeParseJson(text) {
  const cleaned = stripJsonFences(text).replace(/,\s*([}\]])/g, '$1');
  try {
    return JSON.parse(cleaned);
  } catch (firstErr) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const sliced = cleaned.slice(firstBrace, lastBrace + 1).replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(sliced);
      } catch (secondErr) {
        const parseErr = new Error(
          `Phản hồi JSON từ Gemini bị lỗi cú pháp hoặc bị cắt ngắn (${secondErr.message}). Hãy thử giảm bớt số câu hỏi hoặc thử lại.`
        );
        parseErr.statusCode = 502;
        throw parseErr;
      }
    }
    const parseErr = new Error(
      `Phản hồi từ Gemini không phải định dạng JSON hợp lệ (${firstErr.message}).`
    );
    parseErr.statusCode = 502;
    throw parseErr;
  }
}

export async function testAndListModels(apiKey) {
  if (!apiKey) {
    throw new Error('Chưa có Gemini API Key. Hãy nhập API Key trên giao diện hoặc cấu hình GEMINI_API_KEY trong file .env.');
  }

  const url = `${GEMINI_BASE}/models?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { method: 'GET' });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.error?.message || `Mã lỗi HTTP ${res.status}`;
    throw new Error(`Không kết nối được Gemini API: ${msg}`);
  }

  const liveModels = (data.models || [])
    .filter(
      (m) =>
        m.name &&
        /^models\/gemini-/i.test(m.name) &&
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent')
    )
    .map((m) => ({
      id: m.name.replace(/^models\//, ''),
      label: m.displayName || m.name.replace(/^models\//, ''),
      description: m.description
        ? m.description.slice(0, 120)
        : 'Hỗ trợ tạo nội dung & chấm điểm có cấu trúc',
    }))
    .filter((m) => !/embedding|imagen|veo|tts|audio|live|aqa/i.test(m.id));

  // Rank recommended Gemini 3.x / 2.5 models first
  const priority = (id) => {
    if (id === 'gemini-3.8-flash') return 1;
    if (id === 'gemini-2.5-flash') return 2;
    if (id === 'gemini-2.5-pro') return 3;
    if (id.includes('3.')) return 4;
    if (id.includes('2.5')) return 5;
    if (id.includes('flash')) return 6;
    if (id.includes('pro')) return 7;
    return 10;
  };

  liveModels.sort((a, b) => priority(a.id) - priority(b.id) || a.id.localeCompare(b.id));

  return {
    connected: true,
    models: liveModels.length > 0 ? liveModels.slice(0, 15) : AVAILABLE_MODELS,
  };
}

async function invokeSingleModel({ apiKey, model, systemInstruction, userPrompt, temperature = 0.45, timeoutMs = 75000 }) {
  const url = `${GEMINI_BASE}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const generationConfig = {
    temperature,
    responseMimeType: 'application/json',
    maxOutputTokens: 16384,
  };

  // Cap thinking budget on Gemini 2.5 / 3.x models to avoid 100s+ timeouts
  if (/(2\.5|3\.)/.test(model)) {
    generationConfig.thinkingConfig = { thinkingBudget: 1024 };
  }

  const payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  let data = {};
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    data = await res.json().catch(() => ({}));
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutErr = new Error(`Model ${model} phản hồi quá lâu (hết ${Math.round(timeoutMs / 1000)}s).`);
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const msg = data?.error?.message || `HTTP ${res.status}`;
    const apiErr = new Error(`Gemini API (${model}) báo lỗi: ${msg}`);
    apiErr.statusCode = res.status;
    throw apiErr;
  }

  const finishReason = data?.candidates?.[0]?.finishReason;
  if (finishReason === 'MAX_TOKENS') {
    const truncErr = new Error(
      `Đề thi quá dài khiến Gemini (${model}) bị cắt ngắn giữa chừng (MAX_TOKENS). Hãy thử giảm số câu hoặc dùng model hỗ trợ đầu ra dài hơn.`
    );
    truncErr.statusCode = 502;
    throw truncErr;
  }

  const candidateText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('\n')
    .trim();

  if (!candidateText) {
    const emptyErr = new Error(`Gemini (${model}) không trả về nội dung (có thể bị giới hạn an toàn hoặc hết quota).`);
    emptyErr.statusCode = 502;
    throw emptyErr;
  }

  return safeParseJson(candidateText);
}

async function callGenerateContent({ apiKey, model, systemInstruction, userPrompt, temperature = 0.45 }) {
  const chosenModel = model || DEFAULT_MODEL;
  const fallbackPool = ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.5-pro'].filter((m) => m !== chosenModel);
  const candidates = [chosenModel, ...fallbackPool];

  let lastError = null;
  for (let i = 0; i < candidates.length; i += 1) {
    const currentModel = candidates[i];
    try {
      const data = await invokeSingleModel({
        apiKey,
        model: currentModel,
        systemInstruction,
        userPrompt,
        temperature,
      });
      const fallbackWarning =
        i > 0
          ? `Model ${chosenModel} đang quá tải hoặc phản hồi chậm; hệ thống đã tự động chuyển sang ${currentModel} để hoàn tất.`
          : null;
      return { data, usedModel: currentModel, fallbackWarning };
    } catch (err) {
      lastError = err;
      const status = err?.statusCode;
      const retryable = status === 502 || status === 503 || status === 429 || status === 504 || status === 404;
      if (!retryable || i === candidates.length - 1) {
        throw err;
      }
      console.warn(`[gemini] ${currentModel} lỗi (${status}), tự động thử model dự phòng tiếp theo...`);
    }
  }

  throw lastError || new Error('Không thể gọi Gemini API.');
}

function buildBalancedContext(sources, maxTotalChars = 36000) {
  const count = Math.max(1, sources.length);
  const perSourceBudget = Math.max(1500, Math.floor(maxTotalChars / count));

  return sources
    .map((src) => {
      const fullText = String(src.text || '').trim();
      let excerpt = fullText;
      if (fullText.length > perSourceBudget) {
        const head = Math.floor(perSourceBudget * 0.65);
        const tail = perSourceBudget - head;
        excerpt = `${fullText.slice(0, head)}\n\n[...lược bớt phần giữa để tối ưu tốc độ...]\n\n${fullText.slice(-tail)}`;
      }
      return `=== [SOURCE_ID: ${src.id}] | [CHAPTER: ${src.chapterTitle || src.name}] ===\n${excerpt}`;
    })
    .join('\n\n');
}

export async function generateExamWithGemini({ apiKey, model, sources, config }) {
  const mcqCount = Math.max(0, Math.min(30, Number(config.mcqCount ?? 6)));
  const essayCount = Math.max(0, Math.min(10, Number(config.essayCount ?? 2)));
  const difficulty = config.difficulty || 'mixed';
  const examTypeMap = {
    regular: 'Kiểm tra Thường xuyên',
    midterm: 'Kiểm tra Giữa kỳ',
    final: 'Kiểm tra Cuối kỳ',
    review: 'Ôn tập Trọng tâm các phần còn yếu',
  };
  const examTypeLabel = examTypeMap[config.examType] || 'Kiểm tra ôn tập';
  const difficultyMap = {
    easy: 'Cơ bản (nhớ & hiểu khái niệm)',
    medium: 'Trung bình (hiểu & vận dụng)',
    hard: 'Nâng cao (phân tích, đánh giá & giải quyết vấn đề)',
    mixed: 'Phân hóa đa mức độ (Dễ – Trung bình – Khó)',
  };

  const contextBlock = buildBalancedContext(sources);
  const validIds = sources.map((s) => s.id);

  const systemInstruction = `Bạn là Giảng viên đại học & Chuyên gia thiết kế đề kiểm tra – đánh giá học thuật với hơn 30 năm kinh nghiệm giảng dạy.
Nhiệm vụ: Tự động nhận diện lĩnh vực/chuyên ngành từ các tài liệu nguồn người dùng cung cấp (có thể là bất kỳ môn học nào: CNTT, Kỹ thuật, Kinh tế, Luật, Y học, Ngoại ngữ, Khoa học cơ bản, Xã hội...) và tạo đề kiểm tra chuẩn học thuật, chính xác, bằng ngôn ngữ phù hợp (ưu tiên tiếng Việt, giữ nguyên thuật ngữ chuyên ngành gốc khi cần thiết).
Quy tắc bắt buộc:
1. Chỉ dựa trên nội dung tài liệu nguồn được cung cấp; tuyệt đối không tự bịa kiến thức ngoài phạm vi tài liệu. Gắn đúng "sourceId" của từng câu vào một trong các mã nguồn hợp lệ.
2. Phân bổ câu hỏi đều và hợp lý trên các tài liệu được chọn.
3. Nếu nội dung có công thức toán học, vật lý, hóa học hoặc ký hiệu đặc biệt, viết bằng LaTeX inline $...$ (không dùng dấu $ cho ký hiệu kỹ thuật không phải toán học hoặc tiền tệ, hãy bọc trong backticks khi cần).
4. Với MỖI câu trắc nghiệm, bắt buộc có đúng 4 phương án A, B, C, D, CHỈ 1 đáp án đúng ("isCorrect": true), và giải thích ngắn gọn (1–2 câu súc tích) vì sao từng phương án A, B, C, D ĐÚNG hay SAI.
5. Với MỖI câu tự luận, bắt buộc có "modelAnswer" súc tích, trọng tâm và "rubric" chia thành 3–4 ý độc lập ("có ý nào có điểm ý đó"), có tổng "weightRatio" bằng 1.0, kèm "expectedKeywords".
6. Chỉ trả về JSON hợp lệ, tuyệt đối không dùng dấu phẩy thừa cuối mảng/object (no trailing commas), không viết dấu nháy kép chưa escape bên trong chuỗi JSON.`;

  const userPrompt = `Hãy tạo một đề **${examTypeLabel}** dựa trên ${sources.length} tài liệu sau đây.
Cấu hình:
- Số câu Trắc nghiệm: ${mcqCount}
- Số câu Tự luận: ${essayCount}
- Mức độ khó: ${difficultyMap[difficulty] || difficultyMap.mixed}
- Danh sách sourceId hợp lệ: ${JSON.stringify(validIds)}
${config.customPrompt ? `- Yêu cầu bổ sung từ người dùng: ${config.customPrompt}` : ''}

Trả về JSON đúng cấu trúc:
{
  "title": "Tiêu đề đề kiểm tra ngắn gọn, phản ánh đúng chủ đề tài liệu",
  "mcqQuestions": [
    {
      "sourceId": "mã thuộc danh sách sourceId hợp lệ",
      "topicName": "Tên chương / tài liệu tương ứng",
      "difficulty": "easy | medium | hard",
      "sourceRef": "Tên tài liệu / phần tham chiếu",
      "question": "Nội dung câu hỏi",
      "options": [
        { "key": "A", "text": "Nội dung", "isCorrect": false, "explanation": "Sai. Vì..." },
        { "key": "B", "text": "Nội dung", "isCorrect": true, "explanation": "Đúng. Vì..." },
        { "key": "C", "text": "Nội dung", "isCorrect": false, "explanation": "Sai. Vì..." },
        { "key": "D", "text": "Nội dung", "isCorrect": false, "explanation": "Sai. Vì..." }
      ],
      "conceptSummary": "Tóm tắt kiến thức cốt lõi 1 câu"
    }
  ],
  "essayQuestions": [
    {
      "sourceId": "mã thuộc danh sách sourceId hợp lệ",
      "topicName": "Tên chương / tài liệu tương ứng",
      "difficulty": "easy | medium | hard",
      "sourceRef": "Tên tài liệu / phần tham chiếu",
      "question": "Nội dung câu hỏi tự luận rõ ràng, có chiều sâu",
      "modelAnswer": "Đáp án mẫu chuẩn xác, đầy đủ ý",
      "rubric": [
        {
          "criterion": "Mô tả cụ thể ý chấm điểm số 1",
          "weightRatio": 0.35,
          "expectedKeywords": ["từ khóa 1", "từ khóa 2"]
        }
      ]
    }
  ]
}

===== NỘI DUNG TÀI LIỆU NGUỒN =====
${contextBlock}`;

  const { data: parsed, usedModel, fallbackWarning } = await callGenerateContent({
    apiKey,
    model,
    systemInstruction,
    userPrompt,
    temperature: 0.4,
  });

  const sourceMap = new Map(sources.map((s) => [s.id, s]));
  const fallbackSource = sources[0];

  const cleanMcq = (Array.isArray(parsed.mcqQuestions) ? parsed.mcqQuestions : [])
    .slice(0, mcqCount)
    .map((q, idx) => {
      const validSrc = sourceMap.get(q.sourceId) || fallbackSource;
      let options = (Array.isArray(q.options) ? q.options : []).slice(0, 4);
      while (options.length < 4) {
        options.push({
          key: ['A', 'B', 'C', 'D'][options.length],
          text: 'Phương án nhiễu không hợp lệ',
          isCorrect: false,
          explanation: 'Sai. Không phù hợp với nội dung tài liệu.',
        });
      }
      // Guarantee exactly 1 correct option
      const correctIndices = options
        .map((o, i) => (o.isCorrect ? i : -1))
        .filter((i) => i !== -1);
      const chosenCorrect = correctIndices.length > 0 ? correctIndices[0] : 0;

      options = options.map((opt, optIdx) => ({
        key: ['A', 'B', 'C', 'D'][optIdx],
        text: String(opt.text || ''),
        isCorrect: optIdx === chosenCorrect,
        explanation:
          String(opt.explanation || '').trim() ||
          (optIdx === chosenCorrect
            ? 'Đúng theo tài liệu nguồn.'
            : 'Sai. Chưa phản ánh đúng bản chất trong tài liệu nguồn.'),
      }));

      return {
        id: `gem-mcq-${Date.now()}-${idx + 1}`,
        sourceId: validSrc.id,
        topicName: q.topicName || validSrc.chapterTitle || validSrc.name,
        difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
        sourceRef: q.sourceRef || validSrc.name,
        question: String(q.question || ''),
        options,
        conceptSummary: String(q.conceptSummary || ''),
      };
    });

  const cleanEssay = (Array.isArray(parsed.essayQuestions) ? parsed.essayQuestions : [])
    .slice(0, essayCount)
    .map((q, idx) => {
      const validSrc = sourceMap.get(q.sourceId) || fallbackSource;
      const rubric = (Array.isArray(q.rubric) ? q.rubric : []).map((r, rIdx) => ({
        id: `r-${idx + 1}-${rIdx + 1}`,
        criterion: String(r.criterion || `Ý chính số ${rIdx + 1}`),
        weightRatio: Number(r.weightRatio) > 0 ? Number(r.weightRatio) : 1,
        expectedKeywords: Array.isArray(r.expectedKeywords) ? r.expectedKeywords : [],
      }));

      return {
        id: `gem-essay-${Date.now()}-${idx + 1}`,
        sourceId: validSrc.id,
        topicName: q.topicName || validSrc.chapterTitle || validSrc.name,
        difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
        sourceRef: q.sourceRef || validSrc.name,
        question: String(q.question || ''),
        modelAnswer: String(q.modelAnswer || ''),
        rubric,
      };
    });

  return {
    title: parsed.title || config.title || `${examTypeLabel}`,
    examType: config.examType || 'regular',
    durationMinutes: Number(config.durationMinutes || 30),
    difficulty,
    sourceIds: validIds,
    sourceNames: sources.map((s) => s.chapterTitle || s.name),
    engineUsed: 'gemini',
    engineLabel: `Google ${usedModel || DEFAULT_MODEL}`,
    warnings: fallbackWarning ? [fallbackWarning] : [],
    createdAt: new Date().toISOString(),
    mcqQuestions: cleanMcq,
    essayQuestions: cleanEssay,
  };
}

export async function gradeEssaysWithGemini({ apiKey, model, essayQuestions = [], essayAnswers = {} }) {
  if (essayQuestions.length === 0) return { essayResults: [], usedFallback: false, warning: null };

  const results = [];
  const toGrade = [];

  for (const q of essayQuestions) {
    const answer = String(essayAnswers?.[q.id] || '').trim();
    if (!answer) {
      results.push({
        questionId: q.id,
        order: q.order,
        sourceId: q.sourceId,
        topicName: q.topicName,
        question: q.question,
        studentAnswer: '',
        modelAnswer: q.modelAnswer || '',
        earnedPoints: 0,
        maxPoints: round2(q.maxPoints || 0),
        graderType: 'gemini',
        overallFeedback: 'Sinh viên chưa trả lời câu tự luận này (0 điểm).',
        rubricEvaluation: (q.rubric || []).map((r) => ({
          id: r.id,
          criterion: r.criterion,
          maxPoints: round2(r.points),
          earnedPoints: 0,
          status: 'missing',
          feedback: 'Chưa có nội dung trả lời.',
        })),
      });
    } else {
      toGrade.push({ question: q, answer });
    }
  }

  if (toGrade.length === 0) {
    return {
      essayResults: results.sort((a, b) => a.order - b.order),
      usedFallback: false,
      warning: null,
    };
  }

  const systemInstruction = `Bạn là Giảng viên đại học & Chuyên gia đánh giá học thuật đang chấm bài tự luận của học viên (tự động thích ứng với đúng môn học và lĩnh vực của câu hỏi).
Nguyên tắc chấm BẮT BUỘC: **"Có ý nào có điểm ý đó"**.
- Chấm ĐỘC LẬP từng tiêu chí trong barem ("rubric").
- Nếu học viên trình bày đúng bản chất của ý (dù diễn đạt khác từ ngữ trong đáp án mẫu): "status": "full", cho tối đa điểm tiêu chí đó.
- Nếu trình bày đúng một phần hoặc thiếu chi tiết/công thức/dẫn chứng: "status": "partial", cho điểm tương xứng (khoảng 30%–70% điểm tiêu chí).
- Nếu sai bản chất hoặc không đề cập: "status": "missing", cho 0 điểm.
- Nhận xét ngắn gọn, khách quan, mang tính sư phạm bằng tiếng Việt.
- Chỉ trả về JSON hợp lệ.`;

  const payloadForPrompt = toGrade.map(({ question, answer }) => ({
    questionId: question.id,
    maxPoints: question.maxPoints,
    question: question.question,
    modelAnswer: question.modelAnswer,
    rubric: question.rubric.map((r) => ({
      id: r.id,
      criterion: r.criterion,
      maxPoints: r.points,
    })),
    studentAnswer: answer,
  }));

  const userPrompt = `Hãy chấm điểm từng câu tự luận sau dựa chặt chẽ vào barem từng ý.
Trả về JSON đúng định dạng:
{
  "evaluations": [
    {
      "questionId": "...",
      "overallFeedback": "Nhận xét tổng quát câu trả lời",
      "rubricEvaluation": [
        {
          "id": "id của tiêu chí",
          "status": "full | partial | missing",
          "earnedPoints": 0.5,
          "feedback": "Giải thích cụ thể vì sao được mức điểm này"
        }
      ]
    }
  ]
}

DỮ LIỆU CHẤM:
${JSON.stringify(payloadForPrompt, null, 2)}`;

  try {
    const { data: parsed } = await callGenerateContent({
      apiKey,
      model,
      systemInstruction,
      userPrompt,
      temperature: 0.15,
    });

    const evalMap = new Map(
      (Array.isArray(parsed.evaluations) ? parsed.evaluations : []).map((e) => [e.questionId, e])
    );

    for (const { question, answer } of toGrade) {
      const ev = evalMap.get(question.id);
      if (!ev) {
        results.push(gradeEssayOffline(question, answer));
        continue;
      }

      const critEvalMap = new Map(
        (Array.isArray(ev.rubricEvaluation) ? ev.rubricEvaluation : []).map((r) => [r.id, r])
      );

      let earnedSum = 0;
      const rubricEvaluation = (question.rubric || []).map((r) => {
        const ce = critEvalMap.get(r.id);
        const maxP = round2(r.points);
        let earned = 0;
        let status = 'missing';
        let feedback = 'Chưa thấy nội dung đáp ứng tiêu chí này.';

        if (ce) {
          const rawScore = Number(ce.earnedPoints);
          earned = Number.isFinite(rawScore)
            ? Math.max(0, Math.min(maxP, round2(rawScore)))
            : 0;
          if (['full', 'partial', 'missing'].includes(ce.status)) {
            status = ce.status;
          } else {
            status = earned >= maxP * 0.85 ? 'full' : earned > 0 ? 'partial' : 'missing';
          }
          feedback = String(ce.feedback || feedback);
        }
        earnedSum += earned;
        return {
          id: r.id,
          criterion: r.criterion,
          maxPoints: maxP,
          earnedPoints: earned,
          status,
          feedback,
        };
      });

      results.push({
        questionId: question.id,
        order: question.order,
        sourceId: question.sourceId,
        topicName: question.topicName,
        question: question.question,
        studentAnswer: answer,
        modelAnswer: question.modelAnswer || '',
        earnedPoints: Math.min(round2(question.maxPoints), round2(earnedSum)),
        maxPoints: round2(question.maxPoints),
        graderType: 'gemini',
        overallFeedback: String(ev.overallFeedback || 'Đã chấm theo barem từng ý bằng Gemini AI.'),
        rubricEvaluation,
      });
    }

    return {
      essayResults: results.sort((a, b) => a.order - b.order),
      usedFallback: false,
      warning: null,
    };
  } catch (err) {
    console.warn(`[gemini] Chấm tự luận lỗi, chuyển sang chế độ Offline: ${err.message}`);
    for (const { question, answer } of toGrade) {
      results.push(gradeEssayOffline(question, answer));
    }
    return {
      essayResults: results.sort((a, b) => a.order - b.order),
      usedFallback: true,
      warning: `Không gọi được Gemini khi chấm tự luận (${err.message}). Đã tự động chuyển sang chấm barem từ khóa Offline để bảo toàn bài nộp.`,
    };
  }
}
