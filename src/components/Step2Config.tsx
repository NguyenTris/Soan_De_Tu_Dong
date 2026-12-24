import { ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react';
import type { ExamConfig, ExamType } from '../types';

interface Step2ConfigProps {
  config: ExamConfig;
  onChange: (next: ExamConfig) => void;
  selectedSourceCount: number;
  onBack: () => void;
  onGenerate: () => void;
}

const PRESETS: { type: ExamType; label: string; mcq: number; essay: number; minutes: number }[] = [
  { type: 'regular', label: 'Thường xuyên', mcq: 6, essay: 1, minutes: 20 },
  { type: 'midterm', label: 'Giữa kỳ', mcq: 12, essay: 2, minutes: 45 },
  { type: 'final', label: 'Cuối kỳ', mcq: 20, essay: 3, minutes: 90 },
  { type: 'review', label: 'Ôn trọng tâm (<60%)', mcq: 8, essay: 2, minutes: 30 },
];

export function Step2Config({
  config,
  onChange,
  selectedSourceCount,
  onBack,
  onGenerate,
}: Step2ConfigProps) {
  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-[#2563EB]" />
          Cấu Hình Đề Kiểm Tra
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Phạm vi đang chọn: <strong>{selectedSourceCount}</strong> tài liệu nguồn. Thang điểm mặc định:{' '}
          <strong>10.0 điểm</strong>.
        </p>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.type}
            type="button"
            onClick={() =>
              onChange({
                ...config,
                examType: preset.type,
                mcqCount: preset.mcq,
                essayCount: preset.essay,
                durationMinutes: preset.minutes,
              })
            }
            className={`interactive-card rounded-xl border p-3.5 text-left cursor-pointer ${
              config.examType === preset.type
                ? 'border-[#2563EB] bg-blue-50/50'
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

      {/* Form controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Số câu Trắc nghiệm</span>
          <input
            type="number"
            min={0}
            max={30}
            value={config.mcqCount}
            onChange={(e) => onChange({ ...config, mcqCount: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Số câu Tự luận</span>
          <input
            type="number"
            min={0}
            max={10}
            value={config.essayCount}
            onChange={(e) => onChange({ ...config, essayCount: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Thời gian làm bài (phút)</span>
          <input
            type="number"
            min={5}
            max={180}
            value={config.durationMinutes}
            onChange={(e) => onChange({ ...config, durationMinutes: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </label>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Tỉ lệ điểm Trắc nghiệm / Tự luận</span>
          <span>
            {config.mcqWeightPercent}% TN — {100 - config.mcqWeightPercent}% TL
          </span>
        </div>
        <input
          type="range"
          min={20}
          max={80}
          step={10}
          value={config.mcqWeightPercent}
          onChange={(e) => onChange({ ...config, mcqWeightPercent: Number(e.target.value) })}
          className="w-full accent-[#2563EB]"
        />
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-slate-700">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.shuffleQuestions}
            onChange={(e) => onChange({ ...config, shuffleQuestions: e.target.checked })}
            className="h-4 w-4 accent-[#2563EB]"
          />
          Trộn thứ tự câu hỏi
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.shuffleOptions}
            onChange={(e) => onChange({ ...config, shuffleOptions: e.target.checked })}
            className="h-4 w-4 accent-[#2563EB]"
          />
          Trộn đáp án A / B / C / D
        </label>
      </div>

      <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>
        <button
          type="button"
          onClick={onGenerate}
          className="interactive-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
        >
          Chuyển sang khu vực đề thi
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
