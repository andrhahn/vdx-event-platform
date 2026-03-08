import { jest } from '@jest/globals';

// Register mocks before any dynamic imports so Jest intercepts transitive loads
jest.unstable_mockModule('../../models/QuestionConfig.js', () => ({
  QuestionConfigModel: { findOne: jest.fn() },
}));

jest.unstable_mockModule('../../services/ticketmaster.js', () => ({
  searchEvents: jest.fn(),
}));

jest.unstable_mockModule('../../services/scoring.js', () => ({
  scoreEvents: jest.fn(),
}));

// Dynamic imports pick up the mocked modules
const { QuestionConfigModel } = await import('../../models/QuestionConfig.js');
const { searchEvents } = await import('../../services/ticketmaster.js');
const { scoreEvents } = await import('../../services/scoring.js');
const { createApp } = await import('../../app.js');

import request from 'supertest';

type MockFn = ReturnType<typeof jest.fn>;
const mockFindOne = QuestionConfigModel.findOne as unknown as MockFn;
const mockSearchEvents = searchEvents as unknown as MockFn;
const mockScoreEvents = scoreEvents as unknown as MockFn;

const app = createApp();

function makeRawEvent(id: string, minPrice?: number) {
  return {
    id,
    name: `Event ${id}`,
    dates: { start: { localDate: '2026-04-01', dateTime: '2026-04-01T18:00:00Z' } },
    classifications: [],
    priceRanges: minPrice !== undefined
      ? [{ type: 'standard', currency: 'USD', min: minPrice, max: minPrice * 2 }]
      : undefined,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockFindOne.mockReturnValue({ lean: jest.fn<() => Promise<null>>().mockResolvedValue(null) });
  mockSearchEvents.mockResolvedValue({ events: [], totalCount: 0 });
  mockScoreEvents.mockReturnValue([]);
});

describe('POST /api/events/search', () => {
  describe('Ticketmaster parameter extraction', () => {
    it('parses city and state from "City, ST" format', async () => {
      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'city', value: 'Austin, TX', answeredAt: new Date() }] });
      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ city: 'Austin', stateCode: 'TX' })
      );
    });

    it('parses city and state from "City ST" format (no comma)', async () => {
      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'city', value: 'Austin TX', answeredAt: new Date() }] });
      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ city: 'Austin', stateCode: 'TX' })
      );
    });

    it('maps travel-distance answer to radius', async () => {
      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'travel-distance', value: '50', answeredAt: new Date() }] });
      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ radius: '50' })
      );
    });

    it('trims and passes keyword answer', async () => {
      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'keyword', value: '  Taylor Swift  ', answeredAt: new Date() }] });
      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ keyword: 'Taylor Swift' })
      );
    });

    it('skips empty keyword answer', async () => {
      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'keyword', value: '   ', answeredAt: new Date() }] });
      const callArgs = mockSearchEvents.mock.calls[0]![0] as Record<string, unknown>;
      expect(callArgs).not.toHaveProperty('keyword');
    });

    it('converts date-range answer to ISO datetime strings', async () => {
      const now = Date.now();
      jest.spyOn(Date, 'now').mockReturnValue(now);

      const expectedStart = new Date(now).toISOString().split('T')[0];
      const expectedEnd = new Date(now + 30 * 86400000).toISOString().split('T')[0];

      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'date-range', value: { min: 0, max: 30 }, answeredAt: new Date() }] });

      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({
          startDateTime: `${expectedStart}T00:00:00Z`,
          endDateTime: `${expectedEnd}T23:59:59Z`,
        })
      );

      jest.restoreAllMocks();
    });

    it('sets classificationId from body.category', async () => {
      await request(app)
        .post('/api/events/search')
        .send({ category: 'KZFzniwnSyZfZ7v7nJ,KnvZfZ7vAe1' });
      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ classificationId: 'KZFzniwnSyZfZ7v7nJ,KnvZfZ7vAe1' })
      );
    });

    it('filter panel dates override date-range answer', async () => {
      await request(app)
        .post('/api/events/search')
        .send({
          answers: [{ questionId: 'date-range', value: { min: 0, max: 30 }, answeredAt: new Date() }],
          startDate: '2026-05-01',
          endDate: '2026-05-31',
        });
      expect(mockSearchEvents).toHaveBeenCalledWith(
        expect.objectContaining({
          startDateTime: '2026-05-01T00:00:00Z',
          endDateTime: '2026-05-31T23:59:59Z',
        })
      );
    });
  });

  describe('price filtering', () => {
    it('passes all events through when no price filter', async () => {
      const events = [makeRawEvent('e1'), makeRawEvent('e2')];
      mockSearchEvents.mockResolvedValue({ events, totalCount: 2 });
      mockScoreEvents.mockReturnValue([]);

      await request(app).post('/api/events/search').send({});
      expect(mockScoreEvents).toHaveBeenCalledWith(events, expect.anything());
    });

    it('filters events by filter panel minPrice/maxPrice; events without priceRanges always pass', async () => {
      const events = [makeRawEvent('cheap', 20), makeRawEvent('expensive', 200), makeRawEvent('no-price')];
      mockSearchEvents.mockResolvedValue({ events, totalCount: 3 });
      mockScoreEvents.mockReturnValue([]);

      await request(app).post('/api/events/search').send({ minPrice: 10, maxPrice: 100 });

      const scoredWith = mockScoreEvents.mock.calls[0]![0] as Array<{ id: string }>;
      expect(scoredWith.map((e) => e.id)).toEqual(['cheap', 'no-price']);
    });

    it('filter panel price overrides budget answer', async () => {
      const events = [makeRawEvent('pricey', 300)];
      mockSearchEvents.mockResolvedValue({ events, totalCount: 1 });
      mockScoreEvents.mockReturnValue([]);

      await request(app)
        .post('/api/events/search')
        .send({
          answers: [{ questionId: 'budget', value: { min: 0, max: 500 }, answeredAt: new Date() }],
          minPrice: 0,
          maxPrice: 100,
        });

      // 300 > 100, filtered out by panel price
      const scoredWith = mockScoreEvents.mock.calls[0]![0] as unknown[];
      expect(scoredWith).toHaveLength(0);
    });

    it('uses budget answer for price filtering when no filter panel price', async () => {
      const events = [makeRawEvent('cheap', 20), makeRawEvent('expensive', 200)];
      mockSearchEvents.mockResolvedValue({ events, totalCount: 2 });
      mockScoreEvents.mockReturnValue([]);

      await request(app)
        .post('/api/events/search')
        .send({ answers: [{ questionId: 'budget', value: { min: 0, max: 50 }, answeredAt: new Date() }] });

      const scoredWith = mockScoreEvents.mock.calls[0]![0] as Array<{ id: string }>;
      expect(scoredWith.map((e) => e.id)).toEqual(['cheap']);
    });
  });

  describe('response shape', () => {
    it('returns events, totalCount, and scoringMeta', async () => {
      const rawEvent = makeRawEvent('e1');
      const scored = [{ ...rawEvent, relevanceScore: 75, scoreBreakdown: [] }];
      mockSearchEvents.mockResolvedValue({ events: [rawEvent], totalCount: 1 });
      mockScoreEvents.mockReturnValue(scored);

      const res = await request(app).post('/api/events/search').send({});
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        events: [expect.objectContaining({ id: 'e1', relevanceScore: 75 })],
        totalCount: 1,
        scoringMeta: { maxPossibleScore: expect.any(Number), answeredQuestions: expect.any(Number) },
      });
    });

    it('works with empty body', async () => {
      const res = await request(app).post('/api/events/search').send({});
      expect(res.status).toBe(200);
      expect(res.body.events).toEqual([]);
    });
  });
});
