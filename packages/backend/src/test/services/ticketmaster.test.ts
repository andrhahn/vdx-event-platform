import { jest } from '@jest/globals';
import { searchEvents } from '../../services/ticketmaster.js';

const mockFetch = jest.fn<typeof fetch>();
global.fetch = mockFetch;

type FakeResponse = {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
};

function makeTmResponse(events: unknown[] = [], totalElements = 0): FakeResponse {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      _embedded: events.length > 0 ? { events } : undefined,
      page: { totalElements },
    }),
    text: async () => '',
  };
}

function makeErrorResponse(status: number, body: string): FakeResponse {
  return { ok: false, status, json: async () => ({}), text: async () => body };
}

beforeEach(() => {
  mockFetch.mockReset();
});

describe('searchEvents', () => {
  it('returns empty events and 0 totalCount when _embedded is absent', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    const result = await searchEvents({});
    expect(result.events).toEqual([]);
    expect(result.totalCount).toBe(0);
  });

  it('returns events and totalCount from API response', async () => {
    const fakeEvents = [{ id: 'e1', name: 'Concert' }, { id: 'e2', name: 'Game' }];
    mockFetch.mockResolvedValueOnce(makeTmResponse(fakeEvents, 2) as unknown as Response);
    const result = await searchEvents({});
    expect(result.events).toHaveLength(2);
    expect(result.totalCount).toBe(2);
  });

  it('throws on non-ok response', async () => {
    mockFetch.mockResolvedValueOnce(makeErrorResponse(401, 'Unauthorized') as unknown as Response);
    await expect(searchEvents({})).rejects.toThrow('Ticketmaster API error 401: Unauthorized');
  });

  it('always sets size=50 and unit=miles', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({});
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.get('size')).toBe('50');
    expect(url.searchParams.get('unit')).toBe('miles');
  });

  it('sets keyword param when provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({ keyword: 'Taylor Swift' });
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.get('keyword')).toBe('Taylor Swift');
  });

  it('does not set keyword param when not provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({});
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.has('keyword')).toBe(false);
  });

  it('sets classificationId param when provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({ classificationId: 'KZFzniwnSyZfZ7v7nJ' });
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.get('classificationId')).toBe('KZFzniwnSyZfZ7v7nJ');
  });

  it('sets city and stateCode params when provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({ city: 'Austin', stateCode: 'TX' });
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.get('city')).toBe('Austin');
    expect(url.searchParams.get('stateCode')).toBe('TX');
  });

  it('sets radius param when provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({ radius: '50' });
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.get('radius')).toBe('50');
  });

  it('sets startDateTime and endDateTime when provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({ startDateTime: '2026-04-01T00:00:00Z', endDateTime: '2026-04-30T23:59:59Z' });
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    expect(url.searchParams.get('startDateTime')).toBe('2026-04-01T00:00:00Z');
    expect(url.searchParams.get('endDateTime')).toBe('2026-04-30T23:59:59Z');
  });

  it('omits optional params when not provided', async () => {
    mockFetch.mockResolvedValueOnce(makeTmResponse() as unknown as Response);
    await searchEvents({});
    const url = new URL(mockFetch.mock.calls[0]![0] as string);
    for (const p of ['classificationId', 'city', 'stateCode', 'radius', 'startDateTime', 'endDateTime']) {
      expect(url.searchParams.has(p)).toBe(false);
    }
  });

  it('handles 500 server error', async () => {
    mockFetch.mockResolvedValueOnce(makeErrorResponse(500, 'Internal Server Error') as unknown as Response);
    await expect(searchEvents({})).rejects.toThrow('Ticketmaster API error 500');
  });
});
