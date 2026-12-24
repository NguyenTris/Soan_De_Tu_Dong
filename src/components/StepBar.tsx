import { Check } from 'lucide-react';
import type { StepKey, UserRole } from '../types';

interface StepBarProps {
  currentStep: StepKey;
  role: UserRole;
  onSelectStep: (step: StepKey) => void;
  hasExam: boolean;
  hasResult: boolean;
}

export function StepBar({
  currentStep,
  role,
  onSelectStep,
  hasExam,
  hasResult,
}: StepBarProps) {
  const steps: { key: StepKey; code: string; title: string; subtitle: string }[] = [
    { key: 1, code: '01', title: 'Kho Tài Liệu', subtitle: '11 slide NT532 & Upload' },
    { key: 2, code: '02', title: 'Cấu Hình Đề Thi', subtitle: 'Số câu, thời gian, tỉ lệ điểm' },
    {
      key: 3,
      code: '03',
      title: role === 'instructor' ? 'Xem Đề & Xuất File' : 'Làm Bài & Nộp Bài',
      subtitle: role === 'instructor' ? 'Đáp án, barem & PDF/Word' : 'Bấm giờ & tự lưu nháp',
    },
    { key: 4, code: '04', title: 'Kết Quả & Phân Tích', subtitle: 'Chấm điểm & % kiến thức' },
  ];

  return (
    <nav aria-label="Quy trình tạo và đánh giá đề thi" className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((step) => {
          const isActive = currentStep === step.key;
          const isDone =
            step.key < currentStep ||
            (step.key === 3 && hasExam && currentStep !== 3) ||
            (step.key === 4 && hasResult && currentStep !== 4);

          return (
            <li key={step.key}>
              <button
                type="button"
                onClick={() => onSelectStep(step.key)}
                className={`interactive-card w-full text-left rounded-xl border px-4 py-3 flex items-center gap-3 cursor-pointer ${
                  isActive
                    ? 'bg-white border-[#2563EB] shadow-sm ring-1 ring-[#2563EB]/20'
                    : 'bg-white border-slate-200 hover:bg-blue-50/40'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isDone && !isActive ? <Check className="w-4 h-4" /> : step.code}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-sm font-semibold truncate ${
                      isActive ? 'text-[#2563EB]' : 'text-slate-900'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{step.subtitle}</div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
