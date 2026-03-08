import type { QuestionConfigDocument } from './question.js';
import type { SessionAnswer } from './session.js';
import type { ScoredEvent } from './event.js';

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

// Questions
export type GetQuestionsResponse = QuestionConfigDocument;
export type PutQuestionsRequest = QuestionConfigDocument;
export type PutQuestionsResponse = QuestionConfigDocument;

// Events
export interface EventSearchParams {
  answers?: SessionAnswer[];
  keyword?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  radius?: number;
}

export interface EventSearchResponse {
  events: ScoredEvent[];
  totalCount: number;
  scoringMeta: {
    maxPossibleScore: number;
    answeredQuestions: number;
  };
}
