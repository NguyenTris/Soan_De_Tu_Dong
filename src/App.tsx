import { useState } from 'react';
import { getSavedApiKey, setSavedApiKey } from './api/client';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { HeaderHero } from './components/HeaderHero';
import { Step1Sources } from './components/Step1Sources';
import { Step2Config } from './components/Step2Config';
import { Step3Exam } from './components/Step3Exam';
import { Step4Results } from './components/Step4Results';
import { StepBar } from './components/StepBar';
import type {
  AnalyticsData,
  AttemptRecord,
  Exam,
  ExamConfig,
  ModelInfo,
  ServerConfig,
  SourceDocument,
  StepKey,
  UserRole,
} from './types';

const DEFAULT_MODELS: ModelInfo[] = [
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    description: 'Nhanh & cân bằng — Khuyên dùng',
  },
  {
    id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro',
    description: 'Suy luận sâu — Đề cuối kỳ & chấm tự luận',
  },
  {
    id: 'gemini-2.0-flash',
    label: 'Gemini 2.0 Flash',
    description: 'Ổn định, tiết kiệm quota',
  },
];

export default function App() {
  const [role, setRole] = useState<UserRole>('student');
  const [step, setStep] = useState<StepKey>(1);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [serverConfig] = useState<ServerConfig | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => getSavedApiKey());
  const [models] = useState<ModelInfo[]>(DEFAULT_MODELS);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');
  const [useDemo, setUseDemo] = useState<boolean>(true);

  const [sources] = useState<SourceDocument[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [exam] = useState<Exam | null>(null);
  const [attempt] = useState<AttemptRecord | null>(null);
  const [analytics] = useState<AnalyticsData | null>(null);

  const [config, setConfig] = useState<ExamConfig>({
    title: 'Đề Kiểm Tra Môn NT532 – Công nghệ IoT Nâng cao',
    examType: 'regular',
    sourceIds: [],
    mcqCount: 6,
    essayCount: 2,
    durationMinutes: 30,
    difficulty: 'mixed',
    mcqWeightPercent: 60,
    shuffleQuestions: true,
    shuffleOptions: true,
    customPrompt: '',
    useDemo: true,
    model: 'gemini-2.5-flash',
  });

  const handleApiKeyChange = (nextKey: string) => {
    setApiKey(nextKey);
    setSavedApiKey(nextKey);
  };

  const handleToggleSource = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStartReviewWeak = (weakSourceIds: string[]) => {
    if (weakSourceIds.length > 0) {
      setSelectedIds(weakSourceIds);
    }
    setConfig((prev) => ({ ...prev, examType: 'review' }));
    setStep(2);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <HeaderHero
        role={role}
        onRoleChange={setRole}
        useDemo={useDemo}
        hasApiKey={Boolean(apiKey.trim() || serverConfig?.hasServerKey)}
        activeModel={selectedModel}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAnalytics={() => setStep(4)}
      />

      <StepBar
        currentStep={step}
        role={role}
        onSelectStep={setStep}
        hasExam={Boolean(exam)}
        hasResult={Boolean(attempt)}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {step === 1 && (
          <Step1Sources
            sources={sources}
            selectedIds={selectedIds}
            onToggleSource={handleToggleSource}
            onSelectAll={() => setSelectedIds(sources.map((s) => s.id))}
            onClearAll={() => setSelectedIds([])}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <Step2Config
            config={config}
            onChange={setConfig}
            selectedSourceCount={selectedIds.length}
            onBack={() => setStep(1)}
            onGenerate={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <Step3Exam
            role={role}
            exam={exam}
            onBack={() => setStep(2)}
            onSubmitMock={() => setStep(4)}
          />
        )}

        {step === 4 && (
          <Step4Results
            attempt={attempt}
            analytics={analytics}
            onStartReviewWeak={handleStartReviewWeak}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        NT532 IoT Exam Studio — UIT · ĐHQG-HCM (Khung sườn dự án Full-Stack React + Vite + Express + Gemini)
      </footer>

      <ApiSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        serverConfig={serverConfig}
        apiKey={apiKey}
        onApiKeyChange={handleApiKeyChange}
        models={models}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        useDemo={useDemo}
        onUseDemoChange={setUseDemo}
      />
    </div>
  );
}
