import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileDown,
  FileText,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { AnalyticsData, AttemptRecord, SourceDocument } from '../types';
import {
  exportExamMarkdown,
  exportExamPrintPDF,
  exportExamWord,
} from '../utils/exporters';
import { MathText } from '../utils/mathText';
import { KnowledgeDashboard } from './KnowledgeDashboard';

interface Step4ResultsProps {
  attempt: AttemptRecord | null;
  analytics: AnalyticsData | null;
  history: AttemptRecord[];
  onSelectHistoryAttempt: (attempt: AttemptRecord) => void;
  onStartReviewWeak: (sourceIds: string[]) => void;
  onCreateNewExam: () => void;
  onResetHistory: () => void;
  onImportBackup: (history: AttemptRecord[], customSources: SourceDocument[]) => void;
  customSources: SourceDocument[];
  initialTab?: 'review' | 'matrix';
}

function getGradeLabel(score: number): { label: string; cls: string } {
  if (score >= 9) return { label: 'Xuất sắc', cls: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40' };
  if (score >= 8) return { label: 'Giỏi', cls: 'bg-blue-500/20 text-blue-100 border-blue-400/40' };
  if (score >= 6.5) return { label: 'Khá', cls: 'bg-sky-500/20 text-sky-100 border-sky-400/40' };
  if (score >= 5) return { label: 'Trung bình', cls: 'bg-amber-500/20 text-amber-100 border-amber-400/40' };
  return { label: 'Cần củng cố', cls: 'bg-rose-500/20 text-rose-100 border-rose-400/40' };
}

function formatPoints(pts: number): string {
  return Number(pts || 0).toFixed(2).replace(/\.00$/, '');
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m} phút ${rem} giây`;
}

export function Step4Results({
  attempt,
  analytics,
  history,
  onSelectHistoryAttempt,
  onStartReviewWeak,
  onCreateNewExam,
  onResetHistory,
  onImportBackup,
  customSources,
  initialTab,
}: Step4ResultsProps) {
  const [tab, setTab] = useState<'review' | 'matrix'>(
    initialTab || (attempt ? 'review' : 'matrix')
  );
  const [mcqFilter, setMcqFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [exportErr, setExportErr] = useState<string | null>(null);

  const handlePrint = (withAnswers: boolean) => {
    if (!attempt?.exam) return;
    setExportErr(null);
    try {
      exportExamPrintPDF(attempt.exam, withAnswers, attempt);
    } catch (err) {
      setExportErr((err as Error).message);
    }
  };

  const filteredMcqs = (attempt?.result.mcqResults || []).filter((item) => {
    if (mcqFilter === 'wrong') return !item.isCorrect;
    if (mcqFilter === 'correct') return item.isCorrect;
    return true;
  });

  return (
    <section className="space-y-5">
      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setTab('review')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'review'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Chi tiết Bài làm &amp; Chấm điểm
          </button>
          <button
            type="button"
            onClick={() => setTab('matrix')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'matrix'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Ma trận % Kiến thức Toàn Nguồn
          </button>
        </div>

        <button
          type="button"
          onClick={onCreateNewExam}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E2640] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Tạo đề kiểm tra mới
        </button>
      </div>

      {exportErr && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {exportErr}
        </div>
      )}

      {tab === 'review' && (
        <>
          {!attempt ? (
            <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center space-y-3">
              <Award className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600">
                Chưa có bài làm nào được chọn để xem chi tiết. Hãy làm bài mới hoặc chọn một bài cũ trong tab <strong>Ma trận % Kiến thức</strong>.
              </p>
              <button
                type="button"
                onClick={() => setTab('matrix')}
                className="interactive-btn px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                Mở Ma trận % Kiến thức
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Score Hero */}
              <div className="rounded-2xl bg-[#1E2640] text-white p-6 space-y-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-semibold ${
                          getGradeLabel(attempt.totalScore).cls
                        }`}
                      >
                        {getGradeLabel(attempt.totalScore).label}
                      </span>
                      <span className="text-xs text-slate-300 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDuration(attempt.timeSpentSeconds)}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold">{attempt.examTitle}</h2>
                    <p className="text-xs text-slate-300">
                      Sinh đề: {attempt.engineLabel} &nbsp;•&nbsp; Chấm tự luận: {attempt.essayGraderLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-white/10 border border-white/15 px-6 py-3 text-center">
                      <div className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">
                        Điểm tổng
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold">
                        {formatPoints(attempt.totalScore)}
                        <span className="text-lg font-medium text-slate-300">
                          /{formatPoints(attempt.maxScore)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="text-slate-300">Trắc nghiệm</div>
                    <div className="text-base font-bold mt-0.5">
                      {formatPoints(attempt.mcqScore)}/{formatPoints(attempt.mcqMax)} đ
                    </div>
                    <div className="text-slate-400">
                      Đúng {attempt.result.mcqCorrectCount}/{attempt.result.mcqTotalCount} câu
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="text-slate-300">Tự luận</div>
                    <div className="text-base font-bold mt-0.5">
                      {formatPoints(attempt.essayScore)}/{formatPoints(attempt.essayMax)} đ
                    </div>
                    <div className="text-slate-400">
                      {attempt.result.essayResults.length} câu (theo barem ý)
                    </div>
                  </div>
                  <div className="col-span-2 flex flex-wrap items-center gap-2 justify-start sm:justify-end">
                    <button
                      type="button"
                      onClick={() => handlePrint(false)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      PDF Đề
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrint(true)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-xs font-semibold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      PDF Đáp án &amp; Bài làm
                    </button>
                    <button
                      type="button"
                      onClick={() => exportExamWord(attempt.exam, true)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      Word
                    </button>
                    <button
                      type="button"
                      onClick={() => exportExamMarkdown(attempt.exam, true)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      .MD
                    </button>
                  </div>
                </div>
              </div>

              {attempt.gradingWarning && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{attempt.gradingWarning}</span>
                </div>
              )}

              {/* MCQ Review */}
              {attempt.result.mcqResults.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <h3 className="text-base font-bold text-[#1E2640]">
                      Giải thích chi tiết Phần Trắc nghiệm (A / B / C / D)
                    </h3>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                      {[
                        { k: 'all' as const, label: `Tất cả (${attempt.result.mcqResults.length})` },
                        {
                          k: 'wrong' as const,
                          label: `Sai/Bỏ (${attempt.result.mcqResults.filter((x) => !x.isCorrect).length})`,
                        },
                        {
                          k: 'correct' as const,
                          label: `Đúng (${attempt.result.mcqCorrectCount})`,
                        },
                      ].map((f) => (
                        <button
                          key={f.k}
                          type="button"
                          onClick={() => setMcqFilter(f.k)}
                          className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                            mcqFilter === f.k
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredMcqs.map((res) => (
                    <article
                      key={res.questionId}
                      className={`rounded-2xl bg-white border p-5 space-y-3 ${
                        res.isCorrect ? 'border-emerald-200' : 'border-rose-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-md ${
                                res.isCorrect
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {res.isCorrect ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" />
                              )}
                              Câu {res.order}
                            </span>
                            <span className="font-semibold text-slate-700">
                              +{formatPoints(res.earnedPoints)}/{formatPoints(res.maxPoints)} điểm
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-500">{res.topicName}</span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900 leading-relaxed pt-1">
                            <MathText text={res.question} />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {res.options.map((opt) => {
                          const isCorrect = opt.isCorrect;
                          const isWrongSelected = opt.isSelected && !opt.isCorrect;

                          return (
                            <div
                              key={opt.key}
                              className={`rounded-xl border px-3.5 py-2.5 text-sm space-y-1 ${
                                isCorrect
                                  ? 'bg-emerald-50/70 border-emerald-300'
                                  : isWrongSelected
                                    ? 'bg-rose-50/80 border-rose-300'
                                    : 'bg-slate-50/60 border-slate-200'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                                    isCorrect
                                      ? 'bg-emerald-600 text-white'
                                      : isWrongSelected
                                        ? 'bg-rose-600 text-white'
                                        : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {opt.key}
                                </span>
                                <div className="flex-1">
                                  <MathText text={opt.text} />
                                  {isCorrect && (
                                    <span className="ml-2 text-[11px] font-bold text-emerald-700">
                                      (Đáp án đúng)
                                    </span>
                                  )}
                                  {isWrongSelected && (
                                    <span className="ml-2 text-[11px] font-bold text-rose-700">
                                      (Bạn đã chọn)
                                    </span>
                                  )}
                                </div>
                              </div>
                              {opt.explanation && (
                                <div className="pl-7 text-xs text-slate-600 leading-relaxed">
                                  <MathText text={opt.explanation} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {res.conceptSummary && (
                        <div className="rounded-lg bg-blue-50/70 border border-blue-100 px-3 py-2 text-xs text-blue-900">
                          <strong>Điểm cốt lõi cần nhớ:</strong>{' '}
                          <MathText text={res.conceptSummary} />
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {/* Essay Review */}
              {attempt.result.essayResults.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-[#1E2640] px-1">
                    Chấm điểm Phần Tự luận (Barem chi tiết từng ý)
                  </h3>

                  {attempt.result.essayResults.map((res) => (
                    <article
                      key={res.questionId}
                      className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                              Tự luận Câu {res.order}
                            </span>
                            <span className="font-bold text-[#2563EB]">
                              {formatPoints(res.earnedPoints)}/{formatPoints(res.maxPoints)} điểm
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-500">{res.topicName}</span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900 pt-1">
                            <MathText text={res.question} />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm space-y-1">
                        <div className="text-[11px] font-bold uppercase text-slate-500">
                          Bài làm của bạn
                        </div>
                        <div className="whitespace-pre-wrap text-slate-800 leading-relaxed">
                          {res.studentAnswer || <em className="text-slate-400">(Không trả lời)</em>}
                        </div>
                      </div>

                      {res.overallFeedback && (
                        <div className="text-xs text-slate-700 bg-blue-50/70 border border-blue-100 rounded-lg px-3.5 py-2.5">
                          <strong>Nhận xét tổng quát:</strong> {res.overallFeedback}
                        </div>
                      )}

                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-slate-700">
                            <tr>
                              <th className="text-left px-3.5 py-2.5 font-semibold">
                                Tiêu chí chấm điểm (Ý)
                              </th>
                              <th className="text-center px-2.5 py-2.5 font-semibold w-28">
                                Trạng thái
                              </th>
                              <th className="text-center px-2.5 py-2.5 font-semibold w-24">
                                Điểm đạt
                              </th>
                              <th className="text-left px-3.5 py-2.5 font-semibold w-64">
                                Giải thích chấm
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {res.rubricEvaluation.map((item) => {
                              const badge =
                                item.status === 'full'
                                  ? { label: 'Đạt đủ', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                                  : item.status === 'partial'
                                    ? { label: 'Đạt một phần', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
                                    : { label: 'Thiếu ý', cls: 'bg-rose-50 text-rose-700 border-rose-200' };

                              return (
                                <tr key={item.id}>
                                  <td className="px-3.5 py-2.5 text-slate-800">
                                    <MathText text={item.criterion} />
                                  </td>
                                  <td className="px-2.5 py-2.5 text-center">
                                    <span
                                      className={`inline-flex px-2 py-0.5 rounded-full border text-[11px] font-semibold ${badge.cls}`}
                                    >
                                      {badge.label}
                                    </span>
                                  </td>
                                  <td className="px-2.5 py-2.5 text-center font-bold text-[#1E2640]">
                                    {formatPoints(item.earnedPoints)}/{formatPoints(item.maxPoints)}
                                  </td>
                                  <td className="px-3.5 py-2.5 text-slate-600">{item.feedback}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 text-sm text-slate-800 leading-relaxed">
                        <div className="text-[11px] font-bold uppercase text-emerald-800 mb-1">
                          Đáp án mẫu đầy đủ
                        </div>
                        <MathText text={res.modelAnswer} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {tab === 'matrix' && (
        <KnowledgeDashboard
          analytics={analytics}
          history={history}
          customSources={customSources}
          onSelectAttempt={(a) => {
            onSelectHistoryAttempt(a);
            setTab('review');
          }}
          onStartReviewWeak={onStartReviewWeak}
          onResetHistory={onResetHistory}
          onImportBackup={onImportBackup}
        />
      )}
    </section>
  );
}
