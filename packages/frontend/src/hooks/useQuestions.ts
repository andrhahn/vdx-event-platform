import { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import type { QuestionConfigDocument } from '@vdx/shared';

export function useQuestions() {
  const [data, setData] = useState<QuestionConfigDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.questions
      .get()
      .then(setData)
      .catch(() => setError('Failed to load questions'))
      .finally(() => setIsLoading(false));
  }, []);

  const updateQuestions = async (updated: QuestionConfigDocument): Promise<void> => {
    const result = await api.questions.put(updated);
    setData(result);
  };

  return { data, isLoading, error, updateQuestions };
}
