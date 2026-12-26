export type ExamMode = "module_quiz" | "model_test";

export interface ExamQuestionDraft {
  _id?: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  topic?: string;
}

export interface ManagerExamItem {
  _id: string;
  mode: ExamMode;
  title: string;
  description: string;
  category: string;
  courseId?: { _id: string; title: string; slug: string } | string;
  moduleIndex?: number;
  durationMinutes: number;
  marksPerQuestion: number;
  negativeMarking: number;
  shuffleQuestions: boolean;
  maxAttempts: number;
  isPublished: boolean;
  questions: ExamQuestionDraft[];
  questionCount: number;
  attemptCount: number;
  averageScore: number;
  createdAt: string;
}

export interface StudentExamSummary {
  _id: string;
  mode: ExamMode;
  title: string;
  description: string;
  category: string;
  courseId?: { _id: string; title: string; slug: string } | string;
  moduleIndex?: number;
  durationMinutes: number;
  marksPerQuestion: number;
  negativeMarking: number;
  maxAttempts: number;
  questionCount: number;
  myAttemptCount: number;
  myBestScore: number | null;
  myBestPercentage: number | null;
}

export interface SafeExamQuestion {
  _id: string;
  question: string;
  options: string[];
  topic?: string;
}

export interface StartedExamSession {
  attemptId: string;
  startedAt: string;
  remainingSeconds: number;
  exam: {
    _id: string;
    mode: ExamMode;
    title: string;
    description: string;
    category: string;
    durationMinutes: number;
    marksPerQuestion: number;
    negativeMarking: number;
    maxAttempts: number;
    questions: SafeExamQuestion[];
  };
}

export interface ExamLeaderboardRow {
  rank: number;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  netScore: number;
  maxPossibleScore: number;
  percentage: number;
  timeTakenSeconds: number;
  correctCount: number;
  wrongCount: number;
  tabSwitchCount: number;
  submittedAt: string;
}

export interface ExamQuestionReview {
  questionId: string;
  question: string;
  options: string[];
  selectedOptionIndex: number | null;
  correctOptionIndex: number;
  explanation: string;
  topic: string;
  status: "correct" | "wrong" | "skipped";
}

export interface ExamSubmissionResult {
  attemptId: string;
  examTitle: string;
  mode: ExamMode;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  rawScore: number;
  negativeDeducted: number;
  netScore: number;
  maxPossibleScore: number;
  percentage: number;
  timeTakenSeconds: number;
  tabSwitchCount: number;
  autoSubmitted: boolean;
  aiFeedback: string;
  myRank: number | null;
  totalExaminees: number;
  leaderboard: ExamLeaderboardRow[];
  review: ExamQuestionReview[];
}
