import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, X } from 'lucide-react';
import {
  extractUploadedFiles,
  fetchConfig,
  fetchSources,
  generateExam,
  getSavedApiKey,
  gradeExam,
  reindexBuiltinSources,
  setSavedApiKey,
} from './api/client';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { HeaderHero } from './components/HeaderHero';
import { Step1Sources } from './components/Step1Sources';
import { Step2Config } from './components/Step2Config';
import { Step3Exam } from './components/Step3Exam';
import { Step4Results } from './components/Step4Results';
import { StepBar } from './components/StepBar';
import type {
  AttemptRecord,
  Exam,
  ExamConfig,
  ExamDraft,
  ModelInfo,
  ServerConfig,
  SourceDocument,
  StepKey,
  UserRole,
} from './types';
import { computeAnalytics } from './utils/analytics';
import {
  loadCustomSources,
  loadDraftLocal,
  loadHistoryLocal,
  loadSettingsLocal,
  saveCustomSources,
  saveDraftLocal,
  saveHistoryLocal,
  saveSettingsLocal,
} from './utils/localStore';

const FALLBACK_MODELS: ModelInfo[] = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    description: 'Mới nhất & nhanh nhất — Khuyên dùng',
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    description: 'Nhanh & cân bằng — Dự phòng ổn định',
  },
  {
    id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro',
    description: 'Suy luận sâu — Đề cuối kỳ & chấm tự luận',
  },
];

export default function App() {
  const initialSettings = useMemo(() => loadSettingsLocal(), []);

  const [role, setRole] = useState<UserRole>(initialSettings.role);
  const [step, setStep] = useState<StepKey>(1);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [serverConfig, setServerConfig] = useState<ServerConfig | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => getSavedApiKey());
  const [models, setModels] = useState<ModelInfo[]>(FALLBACK_MODELS);
  const [selectedModel, setSelectedModel] = useState<string>(initialSettings.selectedModel);
  const [useDemo, setUseDemo] = useState<boolean>(initialSettings.useDemo);

  const [builtinSources, setBuiltinSources] = useState<SourceDocument[]>([]);
  const [customSources, setCustomSources] = useState<SourceDocument[]>(() =>
    loadCustomSources()
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{
    type: 'ok' | 'error';
    message: string;
  } | null>(null);

  const [history, setHistory] = useState<AttemptRecord[]>(() => loadHistoryLocal());
  const [pendingDraft, setPendingDraft] = useState<ExamDraft | null>(() => loadDraftLocal());

  const [exam, setExam] = useState<Exam | null>(null);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(1800);
  const [startedAt, setStartedAt] = useState<string>(new Date().toISOString());
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<AttemptRecord | null>(null);
  const autoSubmittedRef = useRef(false);

  const [config, setConfig] = useState<ExamConfig>({
    title: 'Kiểm tra Thường xuyên — Môn NT532 (IoT Nâng cao)',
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
    useDemo: initialSettings.useDemo,
    model: initialSettings.selectedModel,
  });

  // Merge built-in + custom sources
  const allSources = useMemo(() => {
    const map = new Map<string, SourceDocument>();
    for (const s of builtinSources) map.set(s.id, s);
    for (const c of customSources) {
      if (!map.has(c.id)) map.set(c.id, c);
    }
    return [...map.values()];
  }, [builtinSources, customSources]);

  const analytics = useMemo(
    () => computeAnalytics(allSources, history),
    [allSources, history]
  );

  // Initial load from API
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cfg, srcs] = await Promise.all([fetchConfig(), fetchSources()]);
        if (!active) return;
        setServerConfig(cfg);
        if (cfg.availableModels?.length) setModels(cfg.availableModels);
        if (cfg.hasServerKey && !initialSettings.useDemo) {
          setUseDemo(false);
        }
        setBuiltinSources(srcs);
        setSelectedIds((prev) =>
          prev.length > 0 ? prev : srcs.map((s) => s.id)
        );
      } catch (err) {
        if (!active) return;
        setUploadNotice({
          type: 'error',
          message: `Không kết nối được backend API: ${(err as Error).message}`,
        });
      }
    })();
    return () => {
      active = false;
    };
  }, [initialSettings.useDemo]);

  // Persist settings
  useEffect(() => {
    saveSettingsLocal({ selectedModel, useDemo, role });
  }, [selectedModel, useDemo, role]);

  // Persist draft when student is actively taking an exam
  useEffect(() => {
    if (!exam || role !== 'student' || activeAttempt) return;
    const nowIso = new Date().toISOString();
    const draft: ExamDraft = {
      exam,
      mcqAnswers,
      essayAnswers,
      flaggedIds,
      remainingSeconds,
      startedAt,
      updatedAt: nowIso,
    };
    saveDraftLocal(draft);
    setLastSavedAt(nowIso);
  }, [exam, role, mcqAnswers, essayAnswers, flaggedIds, remainingSeconds, startedAt, activeAttempt]);

  const handleApiKeyChange = (nextKey: string) => {
    setApiKey(nextKey);
    setSavedApiKey(nextKey);
  };

  const handleUploadFiles = async (files: File[]) => {
    setUploading(true);
    setUploadNotice(null);
    try {
      const { created, errors } = await extractUploadedFiles(files);
      if (created.length > 0) {
        const nextCustom = [...customSources, ...created];
        setCustomSources(nextCustom);
        saveCustomSources(nextCustom);
        setSelectedIds((prev) => [...new Set([...prev, ...created.map((c) => c.id)])]);
      }
      if (created.length > 0 && errors.length === 0) {
        setUploadNotice({
          type: 'ok',
          message: `Đã trích xuất và thêm thành công ${created.length} tài liệu mới.`,
        });
      } else if (created.length > 0 && errors.length > 0) {
        setUploadNotice({
          type: 'error',
          message: `Thêm được ${created.length} tệp. Lỗi: ${errors.join(' | ')}`,
        });
      } else if (errors.length > 0) {
        setUploadNotice({ type: 'error', message: errors.join(' | ') });
      }
    } catch (err) {
      setUploadNotice({ type: 'error', message: (err as Error).message });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCustomSource = (id: string) => {
    const nextCustom = customSources.filter((s) => s.id !== id);
    setCustomSources(nextCustom);
    saveCustomSources(nextCustom);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleReindexBuiltin = async () => {
    try {
      const res = await reindexBuiltinSources();
      setBuiltinSources(res.sources);
      setUploadNotice({ type: 'ok', message: res.message });
    } catch (err) {
      setUploadNotice({ type: 'error', message: (err as Error).message });
    }
  };

  const handleToggleSource = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerateExam = async () => {
    setGenerating(true);
    setGenerateError(null);
    setGradeError(null);
    autoSubmittedRef.current = false;

    try {
      const generated = await generateExam(
        {
          ...config,
          sourceIds: selectedIds,
          useDemo,
          model: selectedModel,
        },
        customSources
      );

      setExam(generated);
      setActiveAttempt(null);
      setPendingDraft(null);
      setMcqAnswers({});
      setEssayAnswers({});
      setFlaggedIds([]);
      setRemainingSeconds(Math.max(60, generated.durationMinutes * 60));
      setStartedAt(new Date().toISOString());
      setLastSavedAt(null);
      saveDraftLocal(null);
      setStep(3);
    } catch (err) {
      setGenerateError((err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitExam = useCallback(async () => {
    if (!exam || grading) return;
    setGrading(true);
    setGradeError(null);

    const totalSec = Math.max(60, exam.durationMinutes * 60);
    const timeSpentSeconds = Math.max(1, totalSec - remainingSeconds);

    try {
      const { attempt } = await gradeExam({
        exam,
        mcqAnswers,
        essayAnswers,
        timeSpentSeconds,
        mode: role,
        useDemo,
        model: selectedModel,
      });

      const nextHistory = [attempt, ...history].slice(0, 50);
      setHistory(nextHistory);
      saveHistoryLocal(nextHistory);
      saveDraftLocal(null);
      setPendingDraft(null);
      setActiveAttempt(attempt);
      setStep(4);
    } catch (err) {
      setGradeError((err as Error).message);
    } finally {
      setGrading(false);
    }
  }, [exam, grading, remainingSeconds, mcqAnswers, essayAnswers, role, useDemo, selectedModel, history]);

  const handleTickSecond = useCallback(() => {
    setRemainingSeconds((prev) => {
      if (prev <= 1) {
        if (!autoSubmittedRef.current) {
          autoSubmittedRef.current = true;
          window.setTimeout(() => {
            void handleSubmitExam();
          }, 0);
        }
        return 0;
      }
      return prev - 1;
    });
  }, [handleSubmitExam]);

  const handleRestoreDraft = () => {
    if (!pendingDraft) return;
    setExam(pendingDraft.exam);
    setMcqAnswers(pendingDraft.mcqAnswers || {});
    setEssayAnswers(pendingDraft.essayAnswers || {});
    setFlaggedIds(pendingDraft.flaggedIds || []);
    setRemainingSeconds(pendingDraft.remainingSeconds || 600);
    setStartedAt(pendingDraft.startedAt || new Date().toISOString());
    setActiveAttempt(null);
    setRole('student');
    setPendingDraft(null);
    setStep(3);
  };

  const handleStartReviewWeak = (weakSourceIds: string[]) => {
    if (weakSourceIds.length > 0) {
      setSelectedIds(weakSourceIds);
    }
    setConfig((prev) => ({
      ...prev,
      examType: 'review',
      title: 'Đề Ôn tập Trọng tâm — Chuyên đề NT532 cần củng cố',
      mcqCount: Math.max(6, Math.min(16, weakSourceIds.length * 2)),
      essayCount: 2,
      durationMinutes: 30,
    }));
    setStep(2);
  };

  const handleResetHistory = () => {
    setHistory([]);
    saveHistoryLocal([]);
    setActiveAttempt(null);
  };

  const handleImportBackup = (
    importedHistory: AttemptRecord[],
    importedCustomSources: SourceDocument[]
  ) => {
    const mergedHistoryMap = new Map<string, AttemptRecord>();
    for (const a of [...importedHistory, ...history]) {
      mergedHistoryMap.set(a.attemptId, a);
    }
    const mergedHistory = [...mergedHistoryMap.values()].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt)
    );
    setHistory(mergedHistory);
    saveHistoryLocal(mergedHistory);

    const mergedCustomMap = new Map<string, SourceDocument>();
    for (const s of [...customSources, ...importedCustomSources]) {
      mergedCustomMap.set(s.id, s);
    }
    const mergedCustom = [...mergedCustomMap.values()];
    setCustomSources(mergedCustom);
    saveCustomSources(mergedCustom);
  };

  const hasApiKey = Boolean(apiKey.trim() || serverConfig?.hasServerKey);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <HeaderHero
        role={role}
        onRoleChange={setRole}
        useDemo={useDemo}
        hasApiKey={hasApiKey}
        activeModel={selectedModel}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAnalytics={() => {
          setActiveAttempt(null);
          setStep(4);
        }}
      />

      {/* Draft Restore Banner */}
      {pendingDraft && !exam && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-blue-900">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>
                Phát hiện bài làm đang dở: <strong>{pendingDraft.exam.title}</strong>
                {pendingDraft.updatedAt
                  ? ` (lưu lúc ${new Date(pendingDraft.updatedAt).toLocaleTimeString('vi-VN')})`
                  : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRestoreDraft}
                className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Khôi phục làm tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  saveDraftLocal(null);
                  setPendingDraft(null);
                }}
                className="p-1 text-blue-600 hover:text-blue-900 cursor-pointer"
                title="Bỏ bản nháp"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <StepBar
        currentStep={step}
        role={role}
        onSelectStep={setStep}
        hasExam={Boolean(exam)}
        hasResult={Boolean(activeAttempt)}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {step === 1 && (
          <Step1Sources
            sources={allSources}
            selectedIds={selectedIds}
            analytics={analytics}
            isServerless={serverConfig?.isServerless}
            uploading={uploading}
            uploadNotice={uploadNotice}
            onDismissNotice={() => setUploadNotice(null)}
            onUploadFiles={handleUploadFiles}
            onDeleteCustomSource={handleDeleteCustomSource}
            onReindexBuiltin={handleReindexBuiltin}
            onToggleSource={handleToggleSource}
            onSelectAll={() => setSelectedIds(allSources.map((s) => s.id))}
            onClearAll={() => setSelectedIds([])}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <Step2Config
            config={config}
            onChange={setConfig}
            selectedSourceCount={selectedIds.length}
            hasApiKey={hasApiKey}
            activeModel={selectedModel}
            useDemo={useDemo}
            generating={generating}
            error={generateError}
            onOpenSettings={() => setSettingsOpen(true)}
            onBack={() => setStep(1)}
            onGenerate={handleGenerateExam}
          />
        )}

        {step === 3 && (
          <Step3Exam
            role={role}
            exam={exam}
            mcqAnswers={mcqAnswers}
            essayAnswers={essayAnswers}
            flaggedIds={flaggedIds}
            remainingSeconds={remainingSeconds}
            lastSavedAt={lastSavedAt}
            grading={grading}
            gradeError={gradeError}
            onSelectMcq={(qid, key) => setMcqAnswers((prev) => ({ ...prev, [qid]: key }))}
            onChangeEssay={(qid, text) => setEssayAnswers((prev) => ({ ...prev, [qid]: text }))}
            onToggleFlag={(qid) =>
              setFlaggedIds((prev) =>
                prev.includes(qid) ? prev.filter((id) => id !== qid) : [...prev, qid]
              )
            }
            onTickSecond={handleTickSecond}
            onSwitchToStudent={() => setRole('student')}
            onBack={() => setStep(2)}
            onSubmitExam={handleSubmitExam}
          />
        )}

        {step === 4 && (
          <Step4Results
            attempt={activeAttempt}
            analytics={analytics}
            history={history}
            customSources={customSources}
            onSelectHistoryAttempt={(a) => setActiveAttempt(a)}
            onStartReviewWeak={handleStartReviewWeak}
            onCreateNewExam={() => setStep(2)}
            onResetHistory={handleResetHistory}
            onImportBackup={handleImportBackup}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Exam Studio v1.0 — Trường ĐH Công nghệ Thông tin (UIT · ĐHQG-HCM)
      </footer>

      <ApiSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        serverConfig={serverConfig}
        apiKey={apiKey}
        onApiKeyChange={handleApiKeyChange}
        models={models}
        onModelsLoaded={setModels}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        useDemo={useDemo}
        onUseDemoChange={setUseDemo}
      />
    </div>
  );
}
