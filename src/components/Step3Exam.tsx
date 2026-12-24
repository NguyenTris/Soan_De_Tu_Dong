import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  Flag,
  Loader2,
  Pause,
  Play,
  Printer,
  Save,
  Send,
  UserRound,
} from 'lucide-react';
import type { Exam, UserRole } from '../types';
import {
  exportExamMarkdown,
  exportExamPrintPDF,
  exportExamWord,
} from '../utils/exporters';
import { MathText } from '../utils/mathText';

interface Step3ExamProps {
  role: UserRole;
  exam: Exam | null;
  mcqAnswers: Record<string, string>;
  essayAnswers: Record<string, string>;
  flaggedIds: string[];
  remainingSeconds: number;
  lastSavedAt: string | null;
  grading: boolean;
  gradeError: string | null;
  onSelectMcq: (questionId: string, optionKey: string) => void;
  onChangeEssay: (questionId: string, text: string) => void;
  onToggleFlag: (questionId: string) => void;
  onTickSecond: () => void;
  onSwitchToStudent: () => void;
  onBack: () => void;
  onSubmitExam: () => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

function formatPoints(pts: number): string {
  return Number(pts || 0).toFixed(2).replace(/\.00$/, '');
}

export function Step3Exam({
  role,
  exam,
  mcqAnswers,
  essayAnswers,
  flaggedIds,
  remainingSeconds,
  lastSavedAt,
  grading,
  gradeError,
  onSelectMcq,
  onChangeEssay,
  onToggleFlag,
  onTickSecond,
  onSwitchToStudent,
  onBack,
  onSubmitExam,
}: Step3ExamProps) {
  const [paused, setPaused] = useState(false);
  const [showAnswersInstructor, setShowAnswersInstructor] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [exportErr, setExportErr] = useState<string | null>(null);

  useEffect(() => {
    if (!exam || role !== 'student' || paused || grading || remainingSeconds <= 0) return;
    const timer = window.setInterval(() => {
      onTickSecond();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [exam, role, paused, grading, remainingSeconds, onTickSecond]);

  if (!exam) {
    return (
      <section className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-4">
        <p className="text-sm text-slate-600">
          Chưa có đề kiểm tra nào được tạo. Vui lòng quay lại bước 02 để cấu hình và sinh đề.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Cấu hình đề
        </button>
      </section>
    );
  }

  const totalQuestions = exam.mcqQuestions.length + exam.essayQuestions.length;
  const answeredMcq = exam.mcqQuestions.filter((q) => Boolean(mcqAnswers[q.id])).length;
  const answeredEssay = exam.essayQuestions.filter(
    (q) => Boolean((essayAnswers[q.id] || '').trim())
  ).length;
  const answeredCount = answeredMcq + answeredEssay;
  const unansweredCount = totalQuestions - answeredCount;
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const totalDurationSec = Math.max(60, exam.durationMinutes * 60);
  const isTimeLow = remainingSeconds <= totalDurationSec * 0.2;

  const scrollToQuestion = (id: string) => {
    const el = document.getElementById(`q-card-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleRequestSubmit = () => {
    if (unansweredCount > 0) {
      setConfirmOpen(true);
    } else {
      onSubmitExam();
    }
  };

  const handleExportPdf = (withAnswers: boolean) => {
    setExportErr(null);
    try {
      exportExamPrintPDF(exam, withAnswers);
    } catch (err) {
      setExportErr((err as Error).message);
    }
  };

  const savedLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <section className="space-y-5">
      {/* Warnings from generator */}
      {exam.warnings && exam.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 space-y-1">
          {exam.warnings.map((w, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {exportErr && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {exportErr}
        </div>
      )}

      {gradeError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
          {gradeError}
        </div>
      )}

      {/* Sticky Top Control Bar */}
      <div className="sticky top-2 z-30 rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-sm p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#1E2640] truncate">
              {exam.title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-0.5">
              <span>{exam.engineLabel}</span>
              <span>•</span>
              <span>
                {exam.mcqQuestions.length} TN ({formatPoints(exam.mcqTotalPoints)}đ) /{' '}
                {exam.essayQuestions.length} TL ({formatPoints(exam.essayTotalPoints)}đ)
              </span>
              {role === 'student' && savedLabel && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <Save className="w-3 h-3" />
                    Đã lưu nháp {savedLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          {role === 'student' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-mono font-bold ${
                  isTimeLow
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : 'bg-slate-50 border-slate-200 text-[#1E2640]'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatClock(remainingSeconds)}
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="ml-1 p-0.5 rounded hover:bg-slate-200/70 cursor-pointer"
                  title={paused ? 'Tiếp tục tính giờ' : 'Tạm dừng'}
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                type="button"
                disabled={grading}
                onClick={handleRequestSubmit}
                className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
              >
                {grading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang chấm điểm...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Nộp bài &amp; Chấm
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAnswersInstructor((v) => !v)}
                className="interactive-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {showAnswersInstructor ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Ẩn đáp án
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Hiện đáp án &amp; barem
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleExportPdf(false)}
                className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                PDF Đề
              </button>
              <button
                type="button"
                onClick={() => handleExportPdf(true)}
                className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2563EB] bg-blue-50 text-xs font-semibold text-[#2563EB] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                PDF Đáp án
              </button>
              <button
                type="button"
                onClick={() => exportExamWord(exam, showAnswersInstructor)}
                className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                Word (.doc)
              </button>
              <button
                type="button"
                onClick={() => exportExamMarkdown(exam, showAnswersInstructor)}
                className="interactive-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                .MD
              </button>
              <button
                type="button"
                onClick={onSwitchToStudent}
                className="interactive-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E2640] text-white text-xs font-semibold cursor-pointer"
              >
                <UserRound className="w-3.5 h-3.5" />
                Làm thử
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar (Student) */}
        {role === 'student' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                Tiến độ làm bài: <strong>{answeredCount}/{totalQuestions}</strong> câu ({progressPct}%)
              </span>
              {flaggedIds.length > 0 && (
                <span className="text-amber-700 font-medium">
                  Đang đánh dấu xem lại: {flaggedIds.length} câu
                </span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#2563EB] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Question Navigator Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {exam.mcqQuestions.map((q) => {
                const answered = Boolean(mcqAnswers[q.id]);
                const flagged = flaggedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(q.id)}
                    className={`h-7 min-w-[2.1rem] px-1.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                      flagged
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : answered
                          ? 'bg-[#2563EB] border-[#2563EB] text-white'
                          : 'bg-white border-slate-300 text-slate-600 hover:border-[#2563EB]'
                    }`}
                    title={`Trắc nghiệm Câu ${q.order}`}
                  >
                    {q.order}
                  </button>
                );
              })}
              {exam.essayQuestions.map((q) => {
                const answered = Boolean((essayAnswers[q.id] || '').trim());
                const flagged = flaggedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(q.id)}
                    className={`h-7 px-2 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                      flagged
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : answered
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300 text-slate-600 hover:border-[#2563EB]'
                    }`}
                    title={`Tự luận Câu ${q.order}`}
                  >
                    TL{q.order}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Part I: MCQ */}
      {exam.mcqQuestions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-base font-bold text-[#1E2640]">
              PHẦN I. TRẮC NGHIỆM ({formatPoints(exam.mcqTotalPoints)} điểm — {exam.mcqQuestions.length} câu)
            </h3>
          </div>

          {exam.mcqQuestions.map((q) => {
            const chosen = mcqAnswers[q.id] || null;
            const flagged = flaggedIds.includes(q.id);
            const showAnswer = role === 'instructor' && showAnswersInstructor;

            return (
              <article
                id={`q-card-${q.id}`}
                key={q.id}
                className={`rounded-2xl bg-white border p-5 space-y-4 ${
                  flagged ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md">
                        Câu {q.order}
                      </span>
                      <span className="font-semibold text-slate-600">
                        {formatPoints(q.maxPoints)} điểm
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500">{q.topicName}</span>
                    </div>
                    <div className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed pt-1">
                      <MathText text={q.question} />
                    </div>
                  </div>

                  {role === 'student' && (
                    <button
                      type="button"
                      onClick={() => onToggleFlag(q.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold shrink-0 cursor-pointer ${
                        flagged
                          ? 'bg-amber-100 border-amber-400 text-amber-800'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-amber-400 hover:text-amber-700'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      {flagged ? 'Đã gắn cờ' : 'Xem lại'}
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {q.options.map((opt) => {
                    const isSelected = chosen === opt.key;
                    const highlightCorrect = showAnswer && opt.isCorrect;

                    return (
                      <div key={opt.key} className="space-y-1">
                        <button
                          type="button"
                          disabled={role === 'instructor'}
                          onClick={() => onSelectMcq(q.id, opt.key)}
                          className={`option-card w-full text-left rounded-xl border px-4 py-3 flex items-start gap-3 ${
                            role === 'student' ? 'cursor-pointer' : 'cursor-default'
                          } ${
                            highlightCorrect
                              ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-200'
                              : isSelected && role === 'student'
                                ? 'bg-blue-50 border-[#2563EB] ring-1 ring-[#2563EB]/25'
                                : 'bg-white border-slate-200'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 border ${
                              highlightCorrect
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : isSelected && role === 'student'
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-slate-50 text-slate-700 border-slate-300'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <div className="flex-1 text-sm text-slate-800 leading-relaxed">
                            <MathText text={opt.text} />
                            {highlightCorrect && (
                              <span className="ml-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Đáp án đúng
                              </span>
                            )}
                          </div>
                        </button>
                        {showAnswer && opt.explanation && (
                          <div className="pl-11 text-xs text-slate-600 italic leading-relaxed">
                            <MathText text={opt.explanation} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Part II: Essay */}
      {exam.essayQuestions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-[#1E2640] px-1">
            {exam.mcqQuestions.length > 0 ? 'PHẦN II' : 'PHẦN I'}. TỰ LUẬN (
            {formatPoints(exam.essayTotalPoints)} điểm — {exam.essayQuestions.length} câu)
          </h3>

          {exam.essayQuestions.map((q) => {
            const text = essayAnswers[q.id] || '';
            const flagged = flaggedIds.includes(q.id);
            const showAnswer = role === 'instructor' && showAnswersInstructor;

            return (
              <article
                id={`q-card-${q.id}`}
                key={q.id}
                className={`rounded-2xl bg-white border p-5 space-y-4 ${
                  flagged ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Tự luận Câu {q.order}
                      </span>
                      <span className="font-semibold text-slate-600">
                        {formatPoints(q.maxPoints)} điểm
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500">{q.topicName}</span>
                    </div>
                    <div className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed pt-1">
                      <MathText text={q.question} />
                    </div>
                  </div>

                  {role === 'student' && (
                    <button
                      type="button"
                      onClick={() => onToggleFlag(q.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold shrink-0 cursor-pointer ${
                        flagged
                          ? 'bg-amber-100 border-amber-400 text-amber-800'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-amber-400 hover:text-amber-700'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      {flagged ? 'Đã gắn cờ' : 'Xem lại'}
                    </button>
                  )}
                </div>

                {role === 'student' ? (
                  <div className="space-y-1.5">
                    <textarea
                      rows={6}
                      value={text}
                      onChange={(e) => onChangeEssay(q.id, e.target.value)}
                      placeholder="Trình bày câu trả lời theo từng ý rõ ràng (nguyên tắc chấm: có ý nào có điểm ý đó)..."
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm leading-relaxed focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Gợi ý: Viết rõ các khái niệm, công thức và ví dụ liên quan.</span>
                      <span>{countWords(text)} từ</span>
                    </div>
                  </div>
                ) : (
                  showAnswer && (
                    <div className="space-y-3">
                      <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 text-sm text-slate-800 leading-relaxed">
                        <div className="text-xs font-bold text-emerald-800 uppercase mb-1">
                          Đáp án mẫu
                        </div>
                        <MathText text={q.modelAnswer} />
                      </div>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-slate-700">
                            <tr>
                              <th className="text-left px-3.5 py-2.5 font-semibold">
                                Tiêu chí chấm điểm (Barem từng ý)
                              </th>
                              <th className="text-center px-3 py-2.5 font-semibold w-28">
                                Điểm tối đa
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {q.rubric.map((r) => (
                              <tr key={r.id}>
                                <td className="px-3.5 py-2.5 text-slate-700">
                                  <MathText text={r.criterion} />
                                </td>
                                <td className="px-3 py-2.5 text-center font-bold text-[#1E2640]">
                                  {formatPoints(r.points)} đ
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại cấu hình
        </button>

        {role === 'student' && (
          <button
            type="button"
            disabled={grading}
            onClick={handleRequestSubmit}
            className="interactive-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            {grading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Hoàn thành &amp; Nộp bài
          </button>
        )}
      </div>

      {/* Confirm Submit Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Xác nhận nộp bài</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Bạn còn <strong>{unansweredCount}</strong>/{totalQuestions} câu chưa trả lời. Bạn vẫn muốn nộp bài và chấm điểm ngay?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onSubmitExam();
                }}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                Vẫn nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
