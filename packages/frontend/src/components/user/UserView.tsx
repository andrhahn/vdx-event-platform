import { useState, useEffect, useRef } from 'react';
import { QuestionFlow } from './QuestionFlow.js';
import type { QuestionConfigDocument, SessionAnswer } from '@vdx/shared';
import { useSession } from '../../hooks/useSession.js';
import { ResultsTable } from '../results/ResultsTable.js';
import { FilterPanel } from '../results/FilterPanel.js';
import { useEventSearch } from '../../hooks/useEventSearch.js';
import type { FilterState } from '@vdx/shared';

interface UserViewProps {
  questionConfig: QuestionConfigDocument;
  sessionHook: ReturnType<typeof useSession>;
}

export function UserView({ questionConfig, sessionHook }: UserViewProps) {
  const {
    session,
    saveAnswer,
    setCurrentQuestion,
    markCompleted,
    updateSearchParams,
    clearSession,
  } = sessionHook;
  const [filters, setFilters] = useState<FilterState>({ sortBy: 'relevance' });
  const { events, isLoading, error, search } = useEventSearch(filters.sortBy);
  const [showResults, setShowResults] = useState(false);

  const questions = questionConfig.questions.sort((a, b) => a.order - b.order);
  const currentIndex = session.currentQuestionIndex;
  const answers = session.answers;

  useEffect(() => {
    if (session.lastSearchParams?.filters) {
      setFilters(session.lastSearchParams.filters);
    }
    if (session.completedAt) {
      setShowResults(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [debouncedMinPrice, setDebouncedMinPrice] = useState(filters.minPrice);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(filters.maxPrice);
  const priceDebounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    clearTimeout(priceDebounceRef.current);
    priceDebounceRef.current = setTimeout(() => {
      setDebouncedMinPrice(filters.minPrice);
      setDebouncedMaxPrice(filters.maxPrice);
    }, 400);
    return () => clearTimeout(priceDebounceRef.current);
  }, [filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    if (showResults) {
      search({ answers: session.answers, filters });
    }
    // search and filters are stable — omitted to avoid re-fetching on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    showResults,
    filters.categories,
    filters.startDate,
    filters.endDate,
    debouncedMinPrice,
    debouncedMaxPrice,
    session.answers,
  ]);

  function handleAnswer(answer: SessionAnswer) {
    saveAnswer(answer);
    if (currentIndex < questions.length - 1) {
      setCurrentQuestion(currentIndex + 1);
    }
  }

  function handleBack() {
    if (currentIndex > 0) setCurrentQuestion(currentIndex - 1);
  }

  function handleSkip() {
    if (currentIndex < questions.length - 1) {
      setCurrentQuestion(currentIndex + 1);
    } else {
      handleComplete();
    }
  }

  function handleComplete() {
    markCompleted();
    setShowResults(true);
  }

  function handleFilterChange(updated: FilterState) {
    setFilters(updated);
    updateSearchParams('', updated);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {!showResults ? (
        <QuestionFlow
          questions={questions}
          currentIndex={currentIndex}
          answers={answers}
          onAnswer={handleAnswer}
          onBack={currentIndex > 0 ? handleBack : undefined}
          onSkip={handleSkip}
          onComplete={handleComplete}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {events.length > 0 ? `${events.length} events found` : 'Events near you'}
            </h2>
            <button
              onClick={() => {
                clearSession();
                setShowResults(false);
              }}
              className="btn-secondary text-sm"
            >
              Start over
            </button>
          </div>

          <FilterPanel filters={filters} onChange={handleFilterChange} />

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <ResultsTable events={events} isLoading={isLoading} />
        </div>
      )}
    </div>
  );
}
