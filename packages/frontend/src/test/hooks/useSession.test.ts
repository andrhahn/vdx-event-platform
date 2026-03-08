import { renderHook, act } from '@testing-library/react';
import { useSession } from '../../hooks/useSession.js';

const SESSION_KEY = 'vdx_session';

describe('useSession', () => {
  it('initializes empty session when no localStorage data', () => {
    const { result } = renderHook(() => useSession());
    expect(result.current.session.answers).toEqual([]);
    expect(result.current.session.currentQuestionIndex).toBe(0);
    expect(result.current.session.completedAt).toBeUndefined();
  });

  it('loads existing session from localStorage on mount', () => {
    const stored = {
      answers: [{ questionId: 'city', value: 'New York', answeredAt: new Date().toISOString() }],
      currentQuestionIndex: 2,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(stored));
    const { result } = renderHook(() => useSession());
    expect(result.current.session.answers).toHaveLength(1);
    expect(result.current.session.currentQuestionIndex).toBe(2);
  });

  it('handles corrupt localStorage gracefully', () => {
    localStorage.setItem(SESSION_KEY, 'not-valid-json{{{');
    const { result } = renderHook(() => useSession());
    expect(result.current.session.answers).toEqual([]);
  });

  it('saveAnswer appends a new answer', () => {
    const { result } = renderHook(() => useSession());
    act(() => {
      result.current.saveAnswer({
        questionId: 'city',
        value: 'NYC',
        answeredAt: new Date(),
      });
    });
    expect(result.current.session.answers).toHaveLength(1);
    expect(result.current.session.answers[0].value).toBe('NYC');
  });

  it('saveAnswer upserts an existing answer for the same questionId', () => {
    const { result } = renderHook(() => useSession());
    act(() => {
      result.current.saveAnswer({ questionId: 'city', value: 'NYC', answeredAt: new Date() });
      result.current.saveAnswer({ questionId: 'city', value: 'LA', answeredAt: new Date() });
    });
    expect(result.current.session.answers).toHaveLength(1);
    expect(result.current.session.answers[0].value).toBe('LA');
  });

  it('saveAnswer keeps multiple answers for different questionIds', () => {
    const { result } = renderHook(() => useSession());
    act(() => {
      result.current.saveAnswer({ questionId: 'city', value: 'NYC', answeredAt: new Date() });
      result.current.saveAnswer({
        questionId: 'travel-distance',
        value: '25',
        answeredAt: new Date(),
      });
    });
    expect(result.current.session.answers).toHaveLength(2);
  });

  it('setCurrentQuestion updates the index', () => {
    const { result } = renderHook(() => useSession());
    act(() => result.current.setCurrentQuestion(3));
    expect(result.current.session.currentQuestionIndex).toBe(3);
  });

  it('markCompleted sets completedAt', () => {
    const { result } = renderHook(() => useSession());
    act(() => result.current.markCompleted());
    expect(result.current.session.completedAt).toBeDefined();
  });

  it('clearSession resets state and removes localStorage entry', () => {
    const { result } = renderHook(() => useSession());
    act(() => {
      result.current.saveAnswer({ questionId: 'city', value: 'NYC', answeredAt: new Date() });
      result.current.setCurrentQuestion(2);
    });
    act(() => {
      result.current.clearSession();
    });
    expect(result.current.session.answers).toEqual([]);
    expect(result.current.session.currentQuestionIndex).toBe(0);
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('persists changes to localStorage', () => {
    const { result } = renderHook(() => useSession());
    act(() => result.current.setCurrentQuestion(2));
    const stored = JSON.parse(localStorage.getItem(SESSION_KEY)!);
    expect(stored.currentQuestionIndex).toBe(2);
  });

  it('updateSearchParams stores keyword and filters', () => {
    const { result } = renderHook(() => useSession());
    act(() =>
      result.current.updateSearchParams('jazz', {
        sortBy: 'relevance',
        categories: ['KZFzniwnSyZfZ7v7nJ'],
      })
    );
    expect(result.current.session.lastSearchParams?.keyword).toBe('jazz');
    expect(result.current.session.lastSearchParams?.filters.categories).toHaveLength(1);
  });
});
