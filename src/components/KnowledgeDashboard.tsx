import { useRef, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  Clock,
  Download,
  History,
  Layers,
  Target,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AnalyticsData, AttemptRecord, SourceDocument } from '../types';
import { exportStudyBackup, parseStudyBackupFile } from '../utils/localStore';

interface KnowledgeDashboardProps {
  analytics: AnalyticsData | null;
  history: AttemptRecord[];
  customSources: SourceDocument[];
  onSelectAttempt: (attempt: AttemptRecord) => void;
  onStartReviewWeak: (sourceIds: string[]) => void;
  onResetHistory: () => void;
  onImportBackup: (history: AttemptRecord[], customSources: SourceDocument[]) => void;
}

export function KnowledgeDashboard({
  analytics,
  history,
  customSources,
  onSelectAttempt,
  onStartReviewWeak,
  onResetHistory,
  onImportBackup,
}: KnowledgeDashboardProps) {
  const importRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);

  const coverage = analytics?.coveragePercent ?? 0;
  const mastery = analytics?.overallMasteryPercent ?? 0;
  const testedMastery = analytics?.testedMasteryPercent;
  const avgScore = analytics?.averageScore;
  const weakIds = analytics?.weakSources.map((s) => s.sourceId) ?? [];

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setBackupNotice(null);
    try {
      const payload = await parseStudyBackupFile(file);
      onImportBackup(payload.history, payload.customSources);
      setBackupNotice(
        `Đã khôi phục ${payload.history.length} lượt làm bài và ${payload.customSources.length} tài liệu tải lên.`
      );
    } catch (err) {
      setBackupNotice(`Lỗi nhập sao lưu: ${(err as Error).message}`);
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Target className="w-4 h-4 text-[#2563EB]" />
            % Làm chủ toàn bộ nguồn tài liệu
          </div>
          <div className="text-3xl font-extrabold text-[#1E2640] mt-2">{mastery}%</div>
          <p className="text-xs text-slate-500 mt-1">
            Tính trên tất cả {analytics?.totalSources ?? 11} chương (chưa ôn = 0%)
            {testedMastery !== null && testedMastery !== undefined
              ? ` • Riêng chương đã ôn: ${testedMastery}%`
              : ''}
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#2563EB] transition-all duration-500"
              style={{ width: `${mastery}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Layers className="w-4 h-4 text-emerald-600" />
            % Độ phủ tài liệu đã ôn
          </div>
          <div className="text-3xl font-extrabold text-[#1E2640] mt-2">{coverage}%</div>
          <p className="text-xs text-slate-500 mt-1">
            Đã kiểm tra {analytics?.testedSourcesCount ?? 0}/{analytics?.totalSources ?? 11} chuyên đề
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${coverage}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <BookMarked className="w-4 h-4 text-amber-600" />
            Điểm trung bình tích lũy
          </div>
          <div className="text-3xl font-extrabold text-[#1E2640] mt-2">
            {avgScore !== null && avgScore !== undefined ? `${avgScore}/10` : '—'}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tổng số bài đã nộp: {analytics?.totalAttempts ?? 0} bài
          </p>
        </div>
      </div>

      {/* Focused review banner */}
      {weakIds.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Gợi ý ôn tập trọng tâm:</strong> Còn{' '}
              <strong>{weakIds.length}</strong> chuyên đề đạt dưới 60% hoặc chưa từng kiểm tra (
              {analytics?.weakCount ?? 0} chương yếu, {analytics?.untestedCount ?? 0} chương chưa ôn).
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartReviewWeak(weakIds)}
            className="interactive-btn px-4 py-2 rounded-lg bg-[#1E2640] hover:bg-slate-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Tạo đề ôn tập phần yếu ngay
          </button>
        </div>
      )}

      {/* Knowledge Matrix Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#1E2640]">
            Ma trận Mức độ Làm chủ theo Chuyên đề
          </h3>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="text-emerald-700">● Vững ({analytics?.strongCount ?? 0})</span>
            <span className="text-amber-700">● Khá ({analytics?.moderateCount ?? 0})</span>
            <span className="text-rose-700">● Yếu ({analytics?.weakCount ?? 0})</span>
            <span className="text-slate-500">● Chưa ôn ({analytics?.untestedCount ?? 0})</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600 uppercase tracking-wide">
              <tr>
                <th className="text-left px-5 py-3 font-semibold">Chuyên đề / Tài liệu</th>
                <th className="text-center px-3 py-3 font-semibold w-28">Đã luyện</th>
                <th className="text-left px-3 py-3 font-semibold w-52">Tỉ lệ làm chủ</th>
                <th className="text-center px-4 py-3 font-semibold w-32">Đánh giá</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(analytics?.bySource || []).map((item) => {
                const pct = item.masteryPercent;
                const barCls =
                  item.status === 'strong'
                    ? 'bg-emerald-500'
                    : item.status === 'moderate'
                      ? 'bg-amber-500'
                      : item.status === 'weak'
                        ? 'bg-rose-500'
                        : 'bg-slate-200';
                const statusBadge =
                  item.status === 'strong'
                    ? { label: 'Vững (≥80%)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                    : item.status === 'moderate'
                      ? { label: 'Khá (60–79%)', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
                      : item.status === 'weak'
                        ? { label: 'Cần ôn (<60%)', cls: 'bg-rose-50 text-rose-700 border-rose-200' }
                        : { label: 'Chưa ôn', cls: 'bg-slate-50 text-slate-500 border-slate-200' };

                return (
                  <tr key={item.sourceId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-900">{item.chapterTitle}</div>
                      <div className="text-xs text-slate-500">{item.chapterLabel}</div>
                    </td>
                    <td className="px-3 py-3 text-center text-xs text-slate-600">
                      {item.attemptedQuestions > 0 ? `${item.attemptedQuestions} câu` : '—'}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${barCls}`}
                            style={{ width: `${pct ?? 0}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-xs font-bold text-slate-800">
                          {pct !== null ? `${pct}%` : '—'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${statusBadge.cls}`}
                      >
                        {statusBadge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* History & Backup */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm sm:text-base font-bold text-[#1E2640] flex items-center gap-2">
            <History className="w-4 h-4 text-[#2563EB]" />
            Lịch sử làm bài ({history.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={importRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => handleImportFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => exportStudyBackup(history, customSources)}
              className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Xuất sao lưu JSON
            </button>
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Nhập JSON
            </button>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa lịch sử
              </button>
            )}
          </div>
        </div>

        {backupNotice && (
          <div className="mx-5 mt-3 rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-900">
            {backupNotice}
          </div>
        )}

        {history.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Chưa có lượt làm bài nào. Hoàn thành 1 đề kiểm tra để hệ thống tự động thống kê độ phủ và % kiến thức!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((a) => (
              <button
                key={a.attemptId}
                type="button"
                onClick={() => onSelectAttempt(a)}
                className="w-full text-left px-5 py-3.5 hover:bg-blue-50/40 transition-colors flex flex-wrap items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{a.examTitle}</div>
                  <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(a.submittedAt).toLocaleString('vi-VN')}
                    </span>
                    <span>•</span>
                    <span>{a.engineLabel}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#1E2640]">
                    {a.totalScore}/{a.maxScore}
                  </div>
                  <div className="text-[11px] text-[#2563EB] font-semibold">Xem giải thích →</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-xl p-5 space-y-4">
            <h4 className="text-base font-bold text-slate-900">Xác nhận xóa lịch sử?</h4>
            <p className="text-sm text-slate-600">
              Toàn bộ lịch sử làm bài và thống kê % kiến thức hiện tại sẽ được đặt lại về 0.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetHistory();
                }}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Xóa toàn bộ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
