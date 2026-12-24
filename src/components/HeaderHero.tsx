import { BarChart3, GraduationCap, KeyRound, Settings, UserRound } from 'lucide-react';
import type { UserRole } from '../types';

interface HeaderHeroProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  useDemo: boolean;
  hasApiKey: boolean;
  activeModel: string;
  onOpenSettings: () => void;
  onOpenAnalytics: () => void;
}

export function HeaderHero({
  role,
  onRoleChange,
  useDemo,
  hasApiKey,
  activeModel,
  onOpenSettings,
  onOpenAnalytics,
}: HeaderHeroProps) {
  const aiReady = !useDemo && hasApiKey;

  return (
    <header className="bg-[#1E2640] text-white border-b border-slate-700/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
              NT532 IoT Exam Studio
            </h1>
            <p className="text-sm text-slate-300 mt-0.5">
              Hệ thống Tạo Đề Kiểm Tra &amp; Đánh Giá Kiến Thức Môn Công nghệ IoT Nâng cao
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role Switcher */}
          <div className="inline-flex rounded-lg bg-slate-800/80 p-1 border border-slate-700">
            <button
              type="button"
              onClick={() => onRoleChange('student')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                role === 'student'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserRound className="w-3.5 h-3.5" />
              Sinh viên
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('instructor')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                role === 'instructor'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Giảng viên
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAnalytics}
            className="interactive-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-400" />
            Phân tích %
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="interactive-btn inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 cursor-pointer"
          >
            <KeyRound
              className={`w-3.5 h-3.5 ${aiReady ? 'text-emerald-400' : 'text-amber-400'}`}
            />
            <span>{aiReady ? activeModel : 'Chế độ Demo'}</span>
            <Settings className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>
    </header>
  );
}
