export type OxAnswer = 'O' | 'X';

export type DifficultyLevel = '기본' | '보통' | '심화';

export type AppView = 'home' | 'quiz';

export type QuizOrderMode = 'ordered' | 'shuffled';

export interface AuditQuizItem {
  id: string;
  caseNo: string;
  category: string;
  title: string;
  statement: string;
  answer: OxAnswer;
  explanation: string;
  difficulty: DifficultyLevel;
  year: number;
}

export interface QuizAnswerRecord {
  questionId: string;
  caseNo: string;
  category: string;
  title: string;
  statement: string;
  correctAnswer: OxAnswer;
  selectedAnswer: OxAnswer;
  isCorrect: boolean;
}
