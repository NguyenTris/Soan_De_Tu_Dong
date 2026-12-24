import { KeyRound, Server, X } from 'lucide-react';
import type { ModelInfo, ServerConfig } from '../types';

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  serverConfig: ServerConfig | null;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  models: ModelInfo[];
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  useDemo: boolean;
  onUseDemoChange: (useDemo: boolean) => void;
}

export function ApiSettingsModal({
  open,
  onClose,
  serverConfig,
  apiKey,
  onApiKeyChange,
  models,
  selectedModel,
  onModelChange,
  useDemo,
  onUseDemoChange,
}: ApiSettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt Google Gemini API"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-[#1E2640] text-white">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold">Cấu hình Google Gemini &amp; Chế độ Chạy</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
            <Server className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              Trạng thái khóa máy chủ (<code>.env</code>):{' '}
              <strong className={serverConfig?.hasServerKey ? 'text-emerald-700' : 'text-amber-700'}>
                {serverConfig?.hasServerKey ? 'Đã cấu hình GEMINI_API_KEY' : 'Chưa cấu hình'}
              </strong>
            </span>
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-slate-800">
              Gemini API Key cá nhân (tùy chọn — lưu cục bộ trình duyệt)
            </span>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder="AIza..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-slate-800">Model Google Gemini</span>
            <select
              value={selectedModel}
              onChange={(e) => onModelChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.id})
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 cursor-pointer hover:border-[#2563EB]">
            <input
              type="checkbox"
              checked={useDemo}
              onChange={(e) => onUseDemoChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#2563EB]"
            />
            <span className="text-sm text-slate-700">
              <strong className="text-slate-900">Chế độ Demo / Offline</strong>
              <br />
              <span className="text-xs text-slate-500">
                Dùng ngân hàng câu hỏi NT532 tích hợp sẵn (33 câu TN + 11 câu TL) khi chưa nhập API Key.
              </span>
            </span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="interactive-btn px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
            >
              Lưu &amp; Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
