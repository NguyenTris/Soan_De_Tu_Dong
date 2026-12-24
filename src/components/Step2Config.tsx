import {
  AlertCircle,
  ArrowLeft,
  Cpu,
  Loader2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { DifficultyLevel, ExamConfig, ExamType } from '../types';

interface Step2ConfigProps {
  config: ExamConfig;
  onChange: (next: ExamConfig) => void;
  selectedSourceCount: number;
  hasApiKey: boolean;
  activeModel: string;
  useDemo: boolean;
  generating: boolean;
  error: string | null;
  onOpenSettings: () => void;
  onBack: () => void;
  onGenerate: () => void;
}

const PRESETS: {
  type: ExamType;
  label: string;
  defaultTitle: string;
  mcq: number;
  essay: number;
  minutes: number;
  weight: number;
  difficulty: DifficultyLevel;
}[] = [
  {
    type: 'regular',
    label: 'Thường xuyên',
    defaultTitle: 'Kiểm tra Thường xuyên — Môn NT532 (IoT Nâng cao)',
    mcq: 6,
    essay: 1,
    minutes: 20,
    weight: 60,
    difficulty: 'medium',
  },
  {
    type: 'midterm',
    label: 'Giữa kỳ',
    defaultTitle: 'Đề Kiểm tra Giữa kỳ — Môn NT532 (IoT Nâng cao)',
    mcq: 12,
    essay: 2,
    minutes: 45,
    weight: 60,
    difficulty: 'mixed',
  },
  {
    type: 'final',
    label: 'Cuối kỳ',
    defaultTitle: 'Đề Thi Cuối kỳ — Môn NT532 (IoT Nâng cao)',
    mcq: 20,
    essay: 3,
    minutes: 90,
    weight: 50,
    difficulty: 'mixed',
  },
  {
    type: 'review',
    label: 'Ôn trọng tâm (<60%)',
    defaultTitle: 'Đề Ôn tập Trọng tâm — Chuyên đề NT532 cần củng cố',
    mcq: 8,
    essay: 2,
    minutes: 30,
    weight: 60,
    difficulty: 'mixed',
  },
];

export function Step2Config({
  config,
  onChange,
  selectedSourceCount,
  hasApiKey,
  activeModel,
  useDemo,
  generating,
  error,
  onOpenSettings,
  onBack,
  onGenerate,
}: Step2ConfigProps) {
  const hasMcq = config.mcqCount > 0;
  const hasEssay = config.essayCount > 0;
  const mcqTotal = hasMcq && hasEssay ? (10 * config.mcqWeightPercent) / 100 : hasMcq ? 10 : 0;
  const essayTotal = hasMcq && hasEssay ? 10 - mcqTotal : hasEssay ? 10 : 0;
  const mcqEach = hasMcq ? (mcqTotal / config.mcqCount).toFixed(2) : '0';
  const essayEach = hasEssay ? (essayTotal / config.essayCount).toFixed(2) : '0';
  const aiActive = !useDemo && hasApiKey;
  const canGenerate =
    !generating &&
    selectedSourceCount > 0 &&
    (config.mcqCount > 0 || config.essayCount > 0);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#2563EB]" />
            Cấu Hình Đề Kiểm Tra
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Phạm vi nguồn đang chọn: <strong className="text-[#2563EB]">{selectedSourceCount}</strong> tài liệu
            {' '}• Thang điểm chuẩn: <strong>10.00 điểm</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className={`interactive-btn inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
            aiActive
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          <Cpu className="w-4 h-4" />
          {aiActive ? `AI Engine: ${activeModel}` : 'Đang dùng Ngân hàng Demo (Offline)'}
        </button>
      </div>

      {/* Presets */}
      <div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
          Chọn nhanh mẫu đề
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESETS.map((preset) => (
            <button
              key={preset.type}
              type="button"
              onClick={() =>
                onChange({
                  ...config,
                  examType: preset.type,
                  title: preset.defaultTitle,
                  mcqCount: preset.mcq,
                  essayCount: preset.essay,
                  durationMinutes: preset.minutes,
                  mcqWeightPercent: preset.weight,
                  difficulty: preset.difficulty,
                })
              }
              className={`interactive-card rounded-xl border p-3.5 text-left cursor-pointer ${
                config.examType === preset.type
                  ? 'border-[#2563EB] bg-blue-50/55 ring-1 ring-[#2563EB]/20'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="text-sm font-bold text-slate-900">{preset.label}</div>
              <div className="text-xs text-slate-500 mt-1">
                {preset.mcq} TN • {preset.essay} TL • {preset.minutes} phút
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Title & Difficulty */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="md:col-span-2 space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Tiêu đề đề kiểm tra</span>
          <input
            type="text"
            value={config.title}
            onChange={(e) => onChange({ ...config, title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Mức độ khó</span>
          <select
            value={config.difficulty}
            onChange={(e) =>
              onChange({ ...config, difficulty: e.target.value as DifficultyLevel })
            }
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="mixed">Phân hóa (Dễ – TB – Khó)</option>
            <option value="easy">Cơ bản (Nhớ &amp; Hiểu)</option>
            <option value="medium">Trung bình (Vận dụng)</option>
            <option value="hard">Nâng cao (Phân tích &amp; Tính toán)</option>
          </select>
        </label>
      </div>

      {/* Counts & Time */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Số câu Trắc nghiệm (0–30)</span>
          <input
            type="number"
            min={0}
            max={30}
            value={config.mcqCount}
            onChange={(e) =>
              onChange({
                ...config,
                mcqCount: Math.max(0, Math.min(30, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Số câu Tự luận (0–10)</span>
          <input
            type="number"
            min={0}
            max={10}
            value={config.essayCount}
            onChange={(e) =>
              onChange({
                ...config,
                essayCount: Math.max(0, Math.min(10, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Thời gian làm bài (phút)</span>
          <input
            type="number"
            min={5}
            max={180}
            value={config.durationMinutes}
            onChange={(e) =>
              onChange({
                ...config,
                durationMinutes: Math.max(5, Math.min(180, Number(e.target.value) || 30)),
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </label>
      </div>

      {/* 10-point ratio slider */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
          <span>Phân bổ thang điểm 10 (Trắc nghiệm / Tự luận)</span>
          <span className="text-[#2563EB]">
            {hasMcq && hasEssay
              ? `${config.mcqWeightPercent}% TN — ${100 - config.mcqWeightPercent}% TL`
              : hasMcq
                ? '100% Trắc nghiệm'
                : '100% Tự luận'}
          </span>
        </div>

        {hasMcq && hasEssay && (
          <input
            type="range"
            min={20}
            max={80}
            step={10}
            value={config.mcqWeightPercent}
            onChange={(e) =>
              onChange({ ...config, mcqWeightPercent: Number(e.target.value) })
            }
            className="w-full accent-[#2563EB]"
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
            <span className="text-slate-600">Phần Trắc nghiệm ({config.mcqCount} câu)</span>
            <strong className="text-slate-900">
              {mcqTotal.toFixed(2)} đ {hasMcq ? `(~${mcqEach} đ/câu)` : ''}
            </strong>
          </div>
          <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 flex items-center justify-between">
            <span className="text-slate-600">Phần Tự luận ({config.essayCount} câu)</span>
            <strong className="text-slate-900">
              {essayTotal.toFixed(2)} đ {hasEssay ? `(~${essayEach} đ/câu)` : ''}
            </strong>
          </div>
        </div>
      </div>

      {/* Shuffle & Custom prompt */}
      <div className="flex flex-wrap gap-6 text-sm text-slate-700">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.shuffleQuestions}
            onChange={(e) => onChange({ ...config, shuffleQuestions: e.target.checked })}
            className="h-4 w-4 accent-[#2563EB]"
          />
          Trộn ngẫu nhiên thứ tự câu hỏi
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.shuffleOptions}
            onChange={(e) => onChange({ ...config, shuffleOptions: e.target.checked })}
            className="h-4 w-4 accent-[#2563EB]"
          />
          Trộn ngẫu nhiên đáp án A / B / C / D
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-slate-700">
          Yêu cầu bổ sung cho Gemini AI (tùy chọn)
        </span>
        <textarea
          rows={2}
          value={config.customPrompt}
          onChange={(e) => onChange({ ...config, customPrompt: e.target.value })}
          placeholder="Ví dụ: Tập trung vào các khái niệm cốt lõi, câu hỏi tình huống thực tế hoặc bài tập tính toán theo tài liệu đã chọn..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </label>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Actions */}
      <div className="pt-3 border-t border-slate-200 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="interactive-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Chọn lại tài liệu
        </button>

        <button
          type="button"
          disabled={!canGenerate}
          onClick={onGenerate}
          className="interactive-btn inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang biên soạn đề kiểm tra...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Tạo Đề Kiểm Tra
            </>
          )}
        </button>
      </div>
    </section>
  );
}
