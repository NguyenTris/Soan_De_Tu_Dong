export type UserRole = 'student' | 'instructor';
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'mixed';
export type ExamType = 'regular' | 'midterm' | 'final' | 'review';
export type StepKey = 1 | 2 | 3 | 4;

export interface ModelInfo {
  id: string;
  label: string;
  description: string;
}

export interface ServerConfig {
  hasServerKey: boolean;
  defaultModel: string;
  availableModels: ModelInfo[];
  lythuyetDir: string;
  builtinCount: number;
  isServerless?: boolean;
}

export interface SourceDocument {
  id: string;
  filename: string;
  name: string;
  order: number;
  chapterLabel: string;
  chapterTitle: string;
  topicTag: string;
  fileType: string;
  size: number;
  pageCount: number;
  wordCount: number;
  charCount: number;
  keywords: string[];
  preview: string;
  text?: string;
  usedFallback?: boolean;
  isBuiltin: boolean;
  uploadedAt: string;
}

export interface McqOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface McqQuestion {
  id: string;
  order: number;
  sourceId: string;
  topicName: string;
  difficulty: 'easy' | 'medium' | 'hard';
  sourceRef: string;
  question: string;
  maxPoints: number;
  options: McqOption[];
  conceptSummary: string;
}

export interface EssayRubricItem {
  id: string;
  criterion: string;
  weightRatio: number;
  points: number;
  expectedKeywords?: string[];
}

export interface EssayQuestion {
  id: string;
  order: number;
  sourceId: string;
  topicName: string;
  difficulty: 'easy' | 'medium' | 'hard';
  sourceRef: string;
  question: string;
  maxPoints: number;
  modelAnswer: string;
  rubric: EssayRubricItem[];
}

export interface Exam {
  id: string;
  title: string;
  examType: ExamType;
  durationMinutes: number;
  difficulty: DifficultyLevel;
  sourceIds: string[];
  sourceNames: string[];
  engineUsed: 'gemini' | 'demo';
  engineLabel: string;
  warnings: string[];
  createdAt: string;
  maxScore: number;
  mcqTotalPoints: number;
  essayTotalPoints: number;
  mcqQuestions: McqQuestion[];
  essayQuestions: EssayQuestion[];
  configSnapshot?: {
    mcqWeightPercent: number;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    durationMinutes: number;
    difficulty: DifficultyLevel;
  };
}

export interface ExamConfig {
  title: string;
  examType: ExamType;
  sourceIds: string[];
  mcqCount: number;
  essayCount: number;
  durationMinutes: number;
  difficulty: DifficultyLevel;
  mcqWeightPercent: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  customPrompt: string;
  useDemo: boolean;
  model: string;
}

export interface ExamDraft {
  exam: Exam;
  mcqAnswers: Record<string, string>;
  essayAnswers: Record<string, string>;
  flaggedIds: string[];
  remainingSeconds: number;
  startedAt: string;
  updatedAt?: string;
}

export interface McqResultOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  isSelected: boolean;
  explanation: string;
}

export interface McqResult {
  questionId: string;
  order: number;
  sourceId: string;
  topicName: string;
  question: string;
  selectedKey: string | null;
  correctKey: string;
  isCorrect: boolean;
  isUnanswered: boolean;
  earnedPoints: number;
  maxPoints: number;
  conceptSummary: string;
  options: McqResultOption[];
}

export interface RubricEvaluationItem {
  id: string;
  criterion: string;
  maxPoints: number;
  earnedPoints: number;
  status: 'full' | 'partial' | 'missing';
  feedback: string;
}

export interface EssayResult {
  questionId: string;
  order: number;
  sourceId: string;
  topicName: string;
  question: string;
  studentAnswer: string;
  modelAnswer: string;
  earnedPoints: number;
  maxPoints: number;
  graderType: 'gemini' | 'offline';
  overallFeedback: string;
  rubricEvaluation: RubricEvaluationItem[];
}

export interface AttemptRecord {
  attemptId: string;
  submittedAt: string;
  mode: UserRole;
  examTitle: string;
  examType: ExamType;
  totalScore: number;
  maxScore: number;
  mcqScore: number;
  mcqMax: number;
  essayScore: number;
  essayMax: number;
  timeSpentSeconds: number;
  sourceIds: string[];
  engineLabel: string;
  essayGraderLabel: string;
  gradingWarning?: string | null;
  exam: Exam;
  result: {
    mcqScore: number;
    mcqMax: number;
    mcqCorrectCount: number;
    mcqTotalCount: number;
    mcqResults: McqResult[];
    essayScore: number;
    essayMax: number;
    essayResults: EssayResult[];
    gradingWarning?: string | null;
    essayGraderLabel: string;
  };
}

export interface SourceAnalyticsItem {
  sourceId: string;
  chapterLabel: string;
  chapterTitle: string;
  topicTag: string;
  isBuiltin: boolean;
  attemptedQuestions: number;
  mcqCorrect: number;
  mcqTotal: number;
  essayTotal: number;
  earnedPoints: number;
  possiblePoints: number;
  attemptsCount: number;
  lastTestedAt: string | null;
  masteryPercent: number | null;
  status: 'strong' | 'moderate' | 'weak' | 'untested';
}

export interface HistorySummaryItem {
  attemptId: string;
  submittedAt: string;
  mode: UserRole;
  examTitle: string;
  examType: ExamType;
  totalScore: number;
  maxScore: number;
  mcqScore: number;
  mcqMax: number;
  essayScore: number;
  essayMax: number;
  mcqCount: number;
  essayCount: number;
  timeSpentSeconds: number;
  engineLabel: string;
}

export interface AnalyticsData {
  totalSources: number;
  testedSourcesCount: number;
  totalAttempts: number;
  coveragePercent: number;
  overallMasteryPercent: number;
  testedMasteryPercent: number | null;
  averageScore: number | null;
  strongCount: number;
  moderateCount: number;
  weakCount: number;
  untestedCount: number;
  bySource: SourceAnalyticsItem[];
  weakSources: SourceAnalyticsItem[];
  history: HistorySummaryItem[];
}
