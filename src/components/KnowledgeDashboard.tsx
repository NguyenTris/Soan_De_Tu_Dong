import { AlertTriangle, BookMarked, Layers, Target } from 'lucide-react';
import type { AnalyticsData } from '../types';

interface KnowledgeDashboardProps {
  analytics: AnalyticsData | null;
  onStartReviewWeak: (sourceIds: string[]) => void;
}

export function KnowledgeDashboard({
  analytics,
  onStartReviewWeak,
}: KnowledgeDashboardProps) {
  const coverage = analytics?.coveragePercent ?? 0;
  const mastery = analytics?.overallMasteryPercent ?? 0;
  const avgScore = analytics?.averageScore;
  const weakIds = analytics?.weakSources.map((s) => s.sourceId) ?? [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Target className="w-4 h-4 text-[#2563EB]" />
            Mức độ làm chủ toàn bộ nguồn
          </div>
          <div className="text-3xl font-extrabold text-[#1E2640] mt-2">{mastery}%</div>
          <p className="text-xs text-slate-500 mt-1">
            Tính trung bình trên tất cả {analytics?.totalSources ?? 11} tài liệu (chưa ôn = 0%)
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Layers className="w-4 h-4 text-emerald-600" />
            Độ phủ tài liệu đã ôn tập
          </div>
          <div className="text-3xl font-extrabold text-[#1E2640] mt-2">{coverage}%</div>
          <p className="text-xs text-slate-500 mt-1">
            {analytics?.testedSourcesCount ?? 0}/{analytics?.totalSources ?? 11} chương đã có bài làm
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <BookMarked className="w-4 h-4 text-amber-600" />
            Điểm trung bình các lần thi
          </div>
          <div className="text-3xl font-extrabold text-[#1E2640] mt-2">
            {avgScore !== null && avgScore !== undefined ? `${avgScore}/10` : '—'}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tổng số lượt nộp bài: {analytics?.totalAttempts ?? 0}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Gợi ý ôn tập trọng tâm:</strong> Tự động lọc các chuyên đề đạt dưới 60% hoặc chưa từng kiểm tra để tạo đề ôn lại.
          </div>
        </div>
        <button
          type="button"
          onClick={() => onStartReviewWeak(weakIds)}
          className="interactive-btn px-3.5 py-2 rounded-lg bg-[#1E2640] hover:bg-slate-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          Ôn tập phần yếu
        </button>
      </div>
    </div>
  );
}
