import { Award, BarChart3, CheckCircle2 } from 'lucide-react';
import type { AnalyticsData, AttemptRecord } from '../types';
import { KnowledgeDashboard } from './KnowledgeDashboard';

interface Step4ResultsProps {
  attempt: AttemptRecord | null;
  analytics: AnalyticsData | null;
  onStartReviewWeak: (sourceIds: string[]) => void;
}

export function Step4Results({
  attempt,
  analytics,
  onStartReviewWeak,
}: Step4ResultsProps) {
  return (
    <section className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#2563EB]" />
              Kết Quả Chấm Điểm &amp; Giải Thích Chi Tiết
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Hiển thị điểm tổng trên thang 10, giải thích từng phương án A/B/C/D và bảng điểm tự luận theo từng ý trong barem.
            </p>
          </div>
          {attempt && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-center">
              <div className="text-[11px] font-semibold text-blue-700 uppercase">Tổng điểm</div>
              <div className="text-2xl font-extrabold text-[#1E2640]">
                {attempt.totalScore}/{attempt.maxScore}
              </div>
            </div>
          )}
        </div>

        {!attempt && (
          <div className="mt-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 p-5 text-sm text-slate-600 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              Chưa có bài nộp nào trong phiên này. Khi hoàn thiện kết nối UI, khu vực này sẽ hiển thị chi tiết câu đúng/sai kèm giải thích và nhận xét từng ý tự luận.
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 px-1">
          <BarChart3 className="w-4 h-4 text-[#2563EB]" />
          Ma Trận % Kiến Thức Toàn Bộ Nguồn Tài Liệu
        </h3>
        <KnowledgeDashboard analytics={analytics} onStartReviewWeak={onStartReviewWeak} />
      </div>
    </section>
  );
}
