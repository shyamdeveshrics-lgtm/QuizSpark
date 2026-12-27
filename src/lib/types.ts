export type QuestionType = "multiple_choice" | "true_false";
export type Difficulty = "easy" | "medium" | "hard";
export type RoomStatus = "waiting" | "active" | "finished";

export interface QuestionOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  prompt: string;
  type: QuestionType;
  difficulty: Difficulty;
  timeLimit: number; // seconds
  points: number;
  explanation?: string;
  options: QuestionOption[];
  createdAt: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  isPublic: boolean;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface PlayerAnswer {
  questionId: string;
  optionId: string;
  isCorrect: boolean;
  pointsAwarded: number;
  answeredAt: string;
}

export interface Player {
  id: string;
  nickname: string;
  score: number;
  streak: number;
  answers: PlayerAnswer[];
  joinedAt: string;
}

export interface Room {
  pin: string; // 6-digit string
  title: string;
  hostName: string;
  status: RoomStatus;
  questions: Question[]; // Assigned questions for this room
  currentQuestionIndex: number; // -1 when waiting
  questionStartedAt: string | null;
  revealAnswer: boolean;
  players: Player[];
  createdAt: string;
  updatedAt: string;
}

export interface SafeQuestionOption {
  id: string;
  label: string;
}

export interface SafeQuestion {
  id: string;
  prompt: string;
  type: QuestionType;
  difficulty: Difficulty;
  timeLimit: number;
  points: number;
  options: SafeQuestionOption[];
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  score: number;
  streak: number;
  correctCount: number;
  rank: number;
}
