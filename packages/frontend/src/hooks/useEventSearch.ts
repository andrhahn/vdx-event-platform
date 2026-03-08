import { useState, useCallback, useMemo } from 'react';
import { api } from '../api/client.js';
import type { ScoredEvent, FilterState, SessionAnswer } from '@vdx/shared';

interface UseEventSearchReturn {
  events: ScoredEvent[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  search: (params: SearchParams) => void;
}

interface SearchParams {
  answers?: SessionAnswer[];
  keyword?: string;
  category?: string;
  filters: Omit<FilterState, 'sortBy'>;
}

function sortEvents(evts: ScoredEvent[], sortBy: FilterState['sortBy']): ScoredEvent[] {
  const sorted = [...evts];
  if (sortBy === 'date') {
    sorted.sort((a, b) =>
      (a.dates.start.localDate ?? '').localeCompare(b.dates.start.localDate ?? '')
    );
  } else if (sortBy === 'price_asc') {
    sorted.sort(
      (a, b) => (a.priceRanges?.[0]?.min ?? Infinity) - (b.priceRanges?.[0]?.min ?? Infinity)
    );
  } else if (sortBy === 'price_desc') {
    sorted.sort(
      (a, b) => (b.priceRanges?.[0]?.min ?? -Infinity) - (a.priceRanges?.[0]?.min ?? -Infinity)
    );
  }
  return sorted;
}

export function useEventSearch(sortBy: FilterState['sortBy']): UseEventSearchReturn {
  const [rawEvents, setRawEvents] = useState<ScoredEvent[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const events = useMemo(() => sortEvents(rawEvents, sortBy), [rawEvents, sortBy]);

  const search = useCallback(async (params: SearchParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.events.search({
        answers: params.answers,
        keyword: params.keyword,
        category: params.filters.categories?.join(','),
        startDate: params.filters.startDate,
        endDate: params.filters.endDate,
        minPrice: params.filters.minPrice,
        maxPrice: params.filters.maxPrice,
      });
      setRawEvents(res.events);
      setTotalCount(res.totalCount);
    } catch {
      setError('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { events, totalCount, isLoading, error, search };
}
