import { ArrowLeft, Clock, FileDown, Send } from 'lucide-react';
import type { Exam, UserRole } from '../types';

interface Step3ExamProps {
  role: UserRole;
  exam: Exam | null;
  onBack: () => void;
  onSubmitMock: () => void;
}

export function Step3Exam({ role, exam, onBack, onSubmitMock }: Step3ExamProps) {
  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-md">
            <Clock className="w-3.5 h-3.5" />
            {role === 'instructor' ? 'Chế độ Giảng viên (Xem đề & Xuất file)' : 'Chế độ Sinh viên (Làm bài tính giờ)'}
          </span>
          <h2 className="text-lg font-bold text-slate-900 mt-2">
            {exam ? exam.title : 'Khung Giao Diện Đề Kiểm Tra NT532'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === 'instructor' && (
            <button
              type="button"
              disabled={!exam}
              className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Xuất PDF / Word / MD
            </button>
          )}
          <button
            type="button"
            onClick={onSubmitMock}
            className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Xem khung kết quả
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-sm text-slate-600 space-y-2">
        <p className="font-semibold text-slate-800">
          Khu vực hiển thị câu hỏi Trắc nghiệm (KaTeX) &amp; Tự luận (Barem từng ý)
        </p>
        <p>
          Backend đã sẵn sàng endpoint <code className="inline-code">POST /api/exams/generate</code>,{' '}
          <code className="inline-code">PUT /api/draft</code> (tự lưu nháp), và{' '}
          <code className="inline-code">POST /api/exams/grade</code> (chấm điểm).
        </p>
        <p>
          Các hàm xuất đề <code className="inline-code">exportExamPrintPDF</code>,{' '}
          <code className="inline-code">exportExamWord</code>, và{' '}
          <code className="inline-code">exportExamMarkdown</code> đã được viết sẵn tại{' '}
          <code className="inline-code">src/utils/exporters.ts</code>.
        </p>
      </div>

      <div>
        <button
          type="button"
          onClick={onBack}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại cấu hình
        </button>
      </div>
    </section>
  );
}
