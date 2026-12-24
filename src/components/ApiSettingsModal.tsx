import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Server,
  X,
} from 'lucide-react';
import { testGeminiConnection } from '../api/client';
import type { ModelInfo, ServerConfig } from '../types';

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  serverConfig: ServerConfig | null;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  models: ModelInfo[];
  onModelsLoaded: (models: ModelInfo[]) => void;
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
  onModelsLoaded,
  selectedModel,
  onModelChange,
  useDemo,
  onUseDemoChange,
}: ApiSettingsModalProps) {
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const hasAnyKey = Boolean(apiKey.trim() || serverConfig?.hasServerKey);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testGeminiConnection(apiKey);
      if (res.connected && res.models?.length) {
        onModelsLoaded(res.models);
        if (!res.models.some((m) => m.id === selectedModel)) {
          onModelChange(res.models[0].id);
        }
        onUseDemoChange(false);
        setTestResult({
          ok: true,
          message: `Kết nối thành công! Đã tải ${res.models.length} model Gemini khả dụng và tự động bật chế độ AI.`,
        });
      } else {
        setTestResult({ ok: false, message: res.error || 'Không lấy được danh sách model.' });
      }
    } catch (err) {
      setTestResult({ ok: false, message: (err as Error).message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt Google Gemini API"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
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
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
            <Server className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <div>
                Khóa máy chủ (<code className="inline-code">GEMINI_API_KEY</code>):{' '}
                <strong
                  className={serverConfig?.hasServerKey ? 'text-emerald-700' : 'text-amber-700'}
                >
                  {serverConfig?.hasServerKey ? 'Đã cấu hình sẵn' : 'Chưa cấu hình'}
                </strong>
              </div>
              <div className="text-slate-500 mt-0.5">
                {serverConfig?.isServerless
                  ? 'Môi trường Vercel Serverless — cấu hình trong Settings → Environment Variables hoặc nhập khóa cá nhân bên dưới.'
                  : 'Môi trường Local — cấu hình trong file .env hoặc nhập khóa cá nhân bên dưới.'}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800">
              Gemini API Key cá nhân (lưu cục bộ trên trình duyệt)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  onApiKeyChange(e.target.value);
                  setTestResult(null);
                }}
                placeholder="AIzaSy..."
                className="w-full rounded-lg border border-slate-300 pl-3.5 pr-10 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={showKey ? 'Ẩn key' : 'Hiện key'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Lấy API Key miễn phí tại{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[#2563EB] hover:underline font-medium"
              >
                Google AI Studio
              </a>
              . Khóa cá nhân chỉ lưu trong trình duyệt của bạn.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={testing || !hasAnyKey}
              onClick={handleTest}
              className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2563EB] bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {testing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Kiểm tra kết nối &amp; Tải danh sách Model
            </button>
          </div>

          {testResult && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                testResult.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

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

          <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 cursor-pointer hover:border-[#2563EB] transition-colors">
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
                Dùng ngân hàng câu hỏi NT532 tích hợp sẵn (33 câu TN + 11 câu TL) để tạo đề và chấm thử ngay cả khi chưa nhập API Key.
              </span>
            </span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="interactive-btn px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
            >
              Xong &amp; Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
