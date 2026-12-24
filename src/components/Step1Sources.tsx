import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Eye,
  FileText,
  FileUp,
  Loader2,
  RefreshCw,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { fetchSourceDetail } from '../api/client';
import type { AnalyticsData, SourceDocument } from '../types';

interface Step1SourcesProps {
  sources: SourceDocument[];
  selectedIds: string[];
  analytics: AnalyticsData | null;
  isServerless?: boolean;
  uploading: boolean;
  uploadNotice: { type: 'ok' | 'error'; message: string } | null;
  onDismissNotice: () => void;
  onUploadFiles: (files: File[]) => void;
  onDeleteCustomSource: (id: string) => void;
  onReindexBuiltin: () => Promise<void>;
  onToggleSource: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onNext: () => void;
}

export function Step1Sources({
  sources,
  selectedIds,
  analytics,
  isServerless,
  uploading,
  uploadNotice,
  onDismissNotice,
  onUploadFiles,
  onDeleteCustomSource,
  onReindexBuiltin,
  onToggleSource,
  onSelectAll,
  onClearAll,
  onNext,
}: Step1SourcesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [reindexing, setReindexing] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<SourceDocument | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const masteryMap = new Map(
    (analytics?.bySource || []).map((item) => [item.sourceId, item])
  );

  const filteredSources = sources.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.chapterTitle.toLowerCase().includes(q) ||
      s.filename.toLowerCase().includes(q) ||
      s.topicTag.toLowerCase().includes(q) ||
      s.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });

  const selectedSources = sources.filter((s) => selectedIds.includes(s.id));
  const totalPages = selectedSources.reduce((sum, s) => sum + (s.pageCount || 0), 0);
  const totalWords = selectedSources.reduce((sum, s) => sum + (s.wordCount || 0), 0);

  const handleOpenPreview = async (doc: SourceDocument) => {
    setPreviewDoc(doc);
    if (doc.text) return;
    setPreviewLoading(true);
    try {
      const full = await fetchSourceDetail(doc.id);
      setPreviewDoc(full);
    } catch {
      // Keep preview snippet if full load fails
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleReindex = async () => {
    setReindexing(true);
    try {
      await onReindexBuiltin();
    } finally {
      setReindexing(false);
    }
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onUploadFiles(Array.from(fileList));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <section className="space-y-5">
      {/* Header & Summary */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#2563EB]" />
            Kho Tài Liệu Bài Giảng NT532
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Đã chọn <strong className="text-[#2563EB]">{selectedSources.length}</strong>/{sources.length} tài liệu
            {' '}• <strong>{totalPages.toLocaleString('vi-VN')}</strong> trang
            {' '}• <strong>{totalWords.toLocaleString('vi-VN')}</strong> từ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isServerless && (
            <button
              type="button"
              disabled={reindexing}
              onClick={handleReindex}
              className="interactive-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#2563EB] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${reindexing ? 'animate-spin' : ''}`} />
              Quét lại LyThuyet
            </button>
          )}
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
            disabled={selectedIds.length === 0}
            onClick={onNext}
            className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
          >
            Cấu hình đề thi
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFilesSelected(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragOver
            ? 'border-[#2563EB] bg-blue-50/70'
            : 'border-slate-300 bg-white hover:border-[#2563EB]/70'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.md,.txt"
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
        />
        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
          ) : (
            <FileUp className="w-8 h-8 text-[#2563EB]" />
          )}
          <div className="text-sm font-semibold text-slate-800">
            {uploading
              ? 'Đang trích xuất nội dung tài liệu...'
              : 'Kéo thả tài liệu mới vào đây hoặc bấm để tải lên'}
          </div>
          <p className="text-xs text-slate-500">
            Hỗ trợ <code className="inline-code">.pdf</code>, <code className="inline-code">.docx</code>,{' '}
            <code className="inline-code">.md</code>, <code className="inline-code">.txt</code>
            {isServerless ? ' (tệp PDF/DOCX nên dưới 4 MB trên Vercel; MD/TXT đọc trực tiếp trên trình duyệt)' : ''}
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="interactive-btn mt-1 px-4 py-2 rounded-lg bg-[#1E2640] hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            Chọn tệp từ máy tính
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-start justify-between gap-3 ${
            uploadNotice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-start gap-2">
            {uploadNotice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            )}
            <span>{uploadNotice.message}</span>
          </div>
          <button
            type="button"
            onClick={onDismissNotice}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm chương, tên file hoặc từ khóa (MQTT, ZigBee, AoI...)..."
          className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSources.map((src) => {
          const checked = selectedIds.includes(src.id);
          const stat = masteryMap.get(src.id);
          const masteryBadge =
            stat && stat.masteryPercent !== null
              ? stat.status === 'strong'
                ? { label: `Làm chủ ${stat.masteryPercent}%`, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                : stat.status === 'moderate'
                  ? { label: `Khá ${stat.masteryPercent}%`, cls: 'bg-amber-50 text-amber-700 border-amber-200' }
                  : { label: `Cần ôn ${stat.masteryPercent}%`, cls: 'bg-rose-50 text-rose-700 border-rose-200' }
              : { label: 'Chưa kiểm tra', cls: 'bg-slate-50 text-slate-500 border-slate-200' };

          return (
            <div
              key={src.id}
              onClick={() => onToggleSource(src.id)}
              className={`interactive-card rounded-xl border p-4 cursor-pointer flex flex-col justify-between gap-3 ${
                checked ? 'bg-blue-50/45 border-[#2563EB] ring-1 ring-[#2563EB]/15' : 'bg-white border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        src.isBuiltin
                          ? 'bg-[#1E2640]/10 text-[#1E2640]'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {src.chapterLabel}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${masteryBadge.cls}`}
                    >
                      {masteryBadge.label}
                    </span>
                  </div>
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 mt-2.5 leading-snug">
                  {src.chapterTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-1 truncate flex items-center gap-1">
                  <FileText className="w-3 h-3 shrink-0" />
                  <span className="truncate">{src.filename}</span>
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span>
                  {src.pageCount} trang • {src.wordCount.toLocaleString('vi-VN')} từ
                </span>
                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(src)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[#2563EB] hover:bg-blue-50 font-semibold cursor-pointer"
                    title="Xem nội dung đã trích xuất"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Xem
                  </button>
                  {!src.isBuiltin && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomSource(src.id)}
                      className="p-1 rounded-md text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Xóa tài liệu tải lên"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredSources.length === 0 && (
          <div className="col-span-full rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {sources.length === 0
              ? 'Đang tải danh sách tài liệu bài giảng NT532...'
              : 'Không tìm thấy tài liệu phù hợp với từ khóa tìm kiếm.'}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl max-h-[85vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#1E2640] text-white">
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">{previewDoc.chapterTitle}</h3>
                <p className="text-xs text-slate-300 truncate">
                  {previewDoc.filename} • {previewDoc.pageCount} trang •{' '}
                  {previewDoc.wordCount.toLocaleString('vi-VN')} từ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              {previewDoc.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {previewDoc.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-medium border border-blue-100"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
              {previewLoading ? (
                <div className="py-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
                  Đang tải toàn văn tài liệu...
                </div>
              ) : (
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  {(previewDoc.text || previewDoc.preview || 'Không có nội dung hiển thị.').slice(0, 20000)}
                  {(previewDoc.text?.length || 0) > 20000
                    ? '\n\n[...Hiển thị 20.000 ký tự đầu tiên...]'
                    : ''}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
