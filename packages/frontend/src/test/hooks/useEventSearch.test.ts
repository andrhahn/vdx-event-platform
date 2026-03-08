import { renderHook, act, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('../../api/client.js', () => ({
  api: {
    events: {
      search: vi.fn(),
    },
  },
}));

import { useEventSearch } from '../../hooks/useEventSearch.js';
import { api } from '../../api/client.js';
import type { ScoredEvent } from '@vdx/shared';

const mockSearch = api.events.search as ReturnType<typeof vi.fn>;

function makeEvent(id: string, localDate: string, price = 50): ScoredEvent {
  return {
    id,
    name: `Event ${id}`,
    url: `https://example.com/${id}`,
    dates: { start: { localDate, dateTime: `${localDate}T20:00:00Z` } },
    images: [],
    priceRanges: [{ min: price, max: price * 2, currency: 'USD', type: 'standard' }],
    classifications: [],
    relevanceScore: 80,
    scoreBreakdown: [],
  } as unknown as ScoredEvent;
}

const emptyResponse = { events: [], totalCount: 0, scoringMeta: { maxPossibleScore: 0, answeredQuestions: 0 } };

beforeEach(() => vi.clearAllMocks());

describe('useEventSearch', () => {
  it('starts with empty events and no loading state', () => {
    const { result } = renderHook(() => useEventSearch('relevance'));
    expect(result.current.events).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets isLoading during search', async () => {
    let resolve!: (v: typeof emptyResponse) => void;
    mockSearch.mockReturnValue(new Promise((r) => (resolve = r)));
    const { result } = renderHook(() => useEventSearch('relevance'));
    act(() => {
      result.current.search({ filters: {} });
    });
    expect(result.current.isLoading).toBe(true);
    await act(async () => resolve(emptyResponse));
    expect(result.current.isLoading).toBe(false);
  });

  it('populates events after successful search', async () => {
    const events = [makeEvent('a', '2026-06-01')];
    mockSearch.mockResolvedValue({ events, totalCount: 1, scoringMeta: { maxPossibleScore: 0, answeredQuestions: 0 } });
    const { result } = renderHook(() => useEventSearch('relevance'));
    await act(() => result.current.search({ filters: {} }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.events).toHaveLength(1);
    expect(result.current.totalCount).toBe(1);
  });

  it('sets error on search failure', async () => {
    mockSearch.mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useEventSearch('relevance'));
    await act(() => result.current.search({ filters: {} }));
    await waitFor(() => expect(result.current.error).toBe('Failed to load events'));
  });

  it('sorts events by date ascending', async () => {
    const events = [makeEvent('b', '2026-06-01'), makeEvent('a', '2026-03-01')];
    mockSearch.mockResolvedValue({ events, totalCount: 2, scoringMeta: { maxPossibleScore: 0, answeredQuestions: 0 } });
    const { result } = renderHook(() => useEventSearch('date'));
    await act(() => result.current.search({ filters: {} }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.events[0].id).toBe('a');
    expect(result.current.events[1].id).toBe('b');
  });

  it('sorts events by price ascending', async () => {
    const events = [makeEvent('expensive', '2026-03-01', 200), makeEvent('cheap', '2026-03-01', 10)];
    mockSearch.mockResolvedValue({ events, totalCount: 2, scoringMeta: { maxPossibleScore: 0, answeredQuestions: 0 } });
    const { result } = renderHook(() => useEventSearch('price_asc'));
    await act(() => result.current.search({ filters: {} }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.events[0].id).toBe('cheap');
  });

  it('sorts events by price descending', async () => {
    const events = [makeEvent('cheap', '2026-03-01', 10), makeEvent('expensive', '2026-03-01', 200)];
    mockSearch.mockResolvedValue({ events, totalCount: 2, scoringMeta: { maxPossibleScore: 0, answeredQuestions: 0 } });
    const { result } = renderHook(() => useEventSearch('price_desc'));
    await act(() => result.current.search({ filters: {} }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.events[0].id).toBe('expensive');
  });

  it('re-sorts existing events when sortBy changes', async () => {
    const events = [makeEvent('b', '2026-06-01', 200), makeEvent('a', '2026-03-01', 10)];
    mockSearch.mockResolvedValue({ events, totalCount: 2, scoringMeta: { maxPossibleScore: 0, answeredQuestions: 0 } });
    const { result, rerender } = renderHook(({ sortBy }) => useEventSearch(sortBy), {
      initialProps: { sortBy: 'relevance' as const },
    });
    await act(() => result.current.search({ filters: {} }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    rerender({ sortBy: 'date' });
    expect(result.current.events[0].id).toBe('a');
  });

  it('passes category filter to search API', async () => {
    mockSearch.mockResolvedValue(emptyResponse);
    const { result } = renderHook(() => useEventSearch('relevance'));
    await act(() => result.current.search({ filters: { categories: ['KZFzniwnSyZfZ7v7nJ'] } }));
    expect(mockSearch).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'KZFzniwnSyZfZ7v7nJ' })
    );
  });
});
