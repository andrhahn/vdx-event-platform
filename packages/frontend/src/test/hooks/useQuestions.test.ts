import { renderHook, act, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('../../api/client.js', () => ({
  api: {
    questions: {
      get: vi.fn(),
      put: vi.fn(),
    },
  },
}));

import { useQuestions } from '../../hooks/useQuestions.js';
import { api } from '../../api/client.js';

const mockGet = api.questions.get as ReturnType<typeof vi.fn>;
const mockPut = api.questions.put as ReturnType<typeof vi.fn>;

const mockConfig = { version: 1, questions: [] };

beforeEach(() => vi.clearAllMocks());

describe('useQuestions', () => {
  it('starts in loading state', () => {
    mockGet.mockResolvedValue(mockConfig);
    const { result } = renderHook(() => useQuestions());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();
  });

  it('fetches questions on mount and sets data', async () => {
    mockGet.mockResolvedValue(mockConfig);
    const { result } = renderHook(() => useQuestions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual(mockConfig);
    expect(result.current.error).toBeNull();
  });

  it('sets error message when fetch fails', async () => {
    mockGet.mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useQuestions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBe('Failed to load questions');
    expect(result.current.data).toBeNull();
  });

  it('updateQuestions calls API PUT and updates state', async () => {
    const updated = { version: 2, questions: [] };
    mockGet.mockResolvedValue(mockConfig);
    mockPut.mockResolvedValue(updated);
    const { result } = renderHook(() => useQuestions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(() => result.current.updateQuestions(updated));
    expect(mockPut).toHaveBeenCalledWith(updated);
    expect(result.current.data).toEqual(updated);
  });

  it('updateQuestions throws when API PUT fails', async () => {
    mockGet.mockResolvedValue(mockConfig);
    mockPut.mockRejectedValue(new Error('Save failed'));
    const { result } = renderHook(() => useQuestions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(act(() => result.current.updateQuestions(mockConfig))).rejects.toThrow();
  });
});
