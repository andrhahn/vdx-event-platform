import { useState, useCallback } from 'react';
import type { SessionAnswer, FilterState } from '@vdx/shared';

const SESSION_KEY = 'vdx_session';

export interface LocalSession {
  answers: SessionAnswer[];
  currentQuestionIndex: number;
  completedAt?: string;
  lastSearchParams?: {
    keyword?: string;
    filters: FilterState;
  };
}

interface UseSessionReturn {
  session: LocalSession;
  saveAnswer: (answer: SessionAnswer) => void;
  setCurrentQuestion: (index: number) => void;
  markCompleted: () => void;
  updateSearchParams: (keyword: string, filters: FilterState) => void;
  clearSession: () => void;
}

function load(): LocalSession {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as LocalSession;
  } catch {}
  return { answers: [], currentQuestionIndex: 0 };
}

function save(s: LocalSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

export function useSession(): UseSessionReturn {
  const [session, setSession] = useState<LocalSession>(() => load());

  const update = useCallback((updater: (s: LocalSession) => LocalSession) => {
    setSession((prev) => {
      const next = updater(prev);
      save(next);
      return next;
    });
  }, []);

  const saveAnswer = useCallback(
    (answer: SessionAnswer) => {
      update((s) => {
        const idx = s.answers.findIndex((a) => a.questionId === answer.questionId);
        const answers =
          idx >= 0 ? s.answers.map((a, i) => (i === idx ? answer : a)) : [...s.answers, answer];
        return { ...s, answers };
      });
    },
    [update]
  );

  const setCurrentQuestion = useCallback(
    (index: number) => {
      update((s) => ({ ...s, currentQuestionIndex: index }));
    },
    [update]
  );

  const markCompleted = useCallback(() => {
    update((s) => ({ ...s, completedAt: new Date().toISOString() }));
  }, [update]);

  const updateSearchParams = useCallback(
    (keyword: string, filters: FilterState) => {
      update((s) => ({ ...s, lastSearchParams: { keyword, filters } }));
    },
    [update]
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession({ answers: [], currentQuestionIndex: 0 });
  }, []);

  return {
    session,
    saveAnswer,
    setCurrentQuestion,
    markCompleted,
    updateSearchParams,
    clearSession,
  };
}
