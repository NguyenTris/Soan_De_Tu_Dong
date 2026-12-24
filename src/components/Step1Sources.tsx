import { ArrowRight, BookOpen, CheckSquare, FileUp, Square } from 'lucide-react';
import type { SourceDocument } from '../types';

interface Step1SourcesProps {
  sources: SourceDocument[];
  selectedIds: string[];
  onToggleSource: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onNext: () => void;
}

export function Step1Sources({
  sources,
  selectedIds,
  onToggleSource,
  onSelectAll,
  onClearAll,
  onNext,
}: Step1SourcesProps) {
  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#2563EB]" />
            Kho Tài Liệu Bài Giảng NT532
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Khung sườn kết nối 11 slide PDF mặc định từ thư mục <code className="inline-code">LyThuyet/</code>{' '}
            và hỗ trợ tải lên thêm tài liệu <code className="inline-code">.pdf</code>,{' '}
            <code className="inline-code">.docx</code>, <code className="inline-code">.md</code>,{' '}
            <code className="inline-code">.txt</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="interactive-btn px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#2563EB] cursor-pointer"
          >
            Chọn tất cả
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="interactive-btn px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#2563EB] cursor-pointer"
          >
            Bỏ chọn
          </button>
          <button
            type="button"
            onClick={onNext}
            className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
          >
            Tiếp tục cấu hình
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Upload Dropzone Scaffold */}
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
        <FileUp className="w-8 h-8 text-[#2563EB] mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-800">
          Khu vực kéo thả / tải thêm tài liệu học tập (Endpoint: <code className="inline-code">POST /api/sources/upload</code>)
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Sẽ hoàn thiện kéo thả, trích xuất trực tiếp và xem trước toàn văn ở bước triển khai giao diện đầy đủ.
        </p>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((src) => {
          const checked = selectedIds.includes(src.id);
          return (
            <button
              key={src.id}
              type="button"
              onClick={() => onToggleSource(src.id)}
              className={`interactive-card text-left rounded-xl border p-4 cursor-pointer ${
                checked
                  ? 'bg-blue-50/40 border-[#2563EB]'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                  {src.chapterLabel}
                </span>
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-[#2563EB] shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </div>
              <h3 className="text-sm font-semibold text-slate-900 mt-2.5 line-clamp-2">
                {src.chapterTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-1 truncate">{src.filename}</p>
              <div className="flex items-center gap-3 mt-3 text-[11px] text-slate-500">
                <span>{src.pageCount} trang</span>
                <span>•</span>
                <span>{src.wordCount.toLocaleString('vi-VN')} từ</span>
              </div>
            </button>
          );
        })}

        {sources.length === 0 && (
          <div className="col-span-full rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Chưa có dữ liệu tài liệu từ backend. Hãy chạy <code className="inline-code">npm run dev</code> sau khi cài dependencies để tự động nạp 11 file PDF NT532.
          </div>
        )}
      </div>
    </section>
  );
}
