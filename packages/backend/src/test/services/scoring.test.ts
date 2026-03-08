import { scoreEvents } from '../../services/scoring.js';
import type { TicketmasterEvent, QuestionConfig, SessionAnswer } from '@vdx/shared';

function makeEvent(overrides: Partial<Record<string, unknown>> = {}): TicketmasterEvent {
  return {
    id: 'evt-1',
    name: 'Test Event',
    dates: { start: { localDate: '2026-03-10', dateTime: '2026-03-10T18:00:00Z' } },
    classifications: [],
    priceRanges: undefined,
    ...overrides,
  } as unknown as TicketmasterEvent;
}

function makeAnswer(questionId: string, value: SessionAnswer['value']): SessionAnswer {
  return { questionId, value, answeredAt: new Date() };
}

const musicQuestion: QuestionConfig = {
  id: 'category',
  label: 'What type of event?',
  type: 'single_select',
  options: [
    { value: 'music', label: 'Music', ticketmasterParam: 'KZFzniwnSyZfZ7v7nJ', scoreWeight: 10 },
    { value: 'sports', label: 'Sports', ticketmasterParam: 'KZFzniwnSyZfZ7v7nE', scoreWeight: 10 },
  ],
} as unknown as QuestionConfig;

const travelDistanceQuestion: QuestionConfig = {
  id: 'travel-distance',
  label: 'How far will you travel?',
  type: 'single_select',
  options: [
    { value: '25', label: '25 miles', scoreWeight: 5 },
    { value: '50', label: '50 miles', scoreWeight: 5 },
  ],
} as unknown as QuestionConfig;

const cityQuestion: QuestionConfig = {
  id: 'city',
  label: 'What city?',
  type: 'text',
  scoreWeight: 8,
} as unknown as QuestionConfig;

const keywordQuestion: QuestionConfig = {
  id: 'keyword',
  label: 'Any keywords?',
  type: 'text',
  scoreWeight: 6,
} as unknown as QuestionConfig;

const budgetQuestion: QuestionConfig = {
  id: 'budget',
  label: 'Budget?',
  type: 'range',
  scoreWeight: 8,
  rangeConfig: { min: 0, max: 500, unit: '$', field: 'price' },
} as unknown as QuestionConfig;

const dateRangeQuestion: QuestionConfig = {
  id: 'date-range',
  label: 'When?',
  type: 'range',
  scoreWeight: 7,
  rangeConfig: { min: 0, max: 90, unit: 'days', field: 'date' },
} as unknown as QuestionConfig;

describe('scoreEvents', () => {
  it('returns empty array for empty events', () => {
    const result = scoreEvents([], {
      questions: [musicQuestion],
      answers: [makeAnswer('category', 'music')],
    });
    expect(result).toEqual([]);
  });

  it('returns events with relevanceScore 0 when no answers', () => {
    const events = [makeEvent(), makeEvent({ id: 'evt-2', name: 'Other Event' })];
    const result = scoreEvents(events, { questions: [musicQuestion], answers: [] });
    expect(result.every((e) => e.relevanceScore === 0)).toBe(true);
  });

  it('returns events with relevanceScore 0 when answer has no matching question config', () => {
    const events = [makeEvent()];
    const result = scoreEvents(events, {
      questions: [],
      answers: [makeAnswer('category', 'music')],
    });
    expect(result[0]!.relevanceScore).toBe(0);
  });

  describe('single_select scoring', () => {
    it('scores 100% when segment id matches selected option', () => {
      const event = makeEvent({
        classifications: [{ segment: { id: 'KZFzniwnSyZfZ7v7nJ', name: 'Music' } }],
      });
      const result = scoreEvents([event], {
        questions: [musicQuestion],
        answers: [makeAnswer('category', 'music')],
      });
      expect(result[0]!.relevanceScore).toBe(100);
    });

    it('scores 0% when segment id does not match', () => {
      const event = makeEvent({
        classifications: [{ segment: { id: 'KZFzniwnSyZfZ7v7nE', name: 'Sports' } }],
      });
      const result = scoreEvents([event], {
        questions: [musicQuestion],
        answers: [makeAnswer('category', 'music')],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });

    it('scores 0% when event has no classifications', () => {
      const event = makeEvent({ classifications: [] });
      const result = scoreEvents([event], {
        questions: [musicQuestion],
        answers: [makeAnswer('category', 'music')],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });

    it('scores 0% when answer value not found in options', () => {
      const event = makeEvent({
        classifications: [{ segment: { id: 'KZFzniwnSyZfZ7v7nJ', name: 'Music' } }],
      });
      const result = scoreEvents([event], {
        questions: [musicQuestion],
        answers: [makeAnswer('category', 'unknown-value')],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });

    it('travel-distance is always matched regardless of event', () => {
      const event = makeEvent({ classifications: [] });
      const result = scoreEvents([event], {
        questions: [travelDistanceQuestion],
        answers: [makeAnswer('travel-distance', '25')],
      });
      expect(result[0]!.relevanceScore).toBe(100);
      expect(result[0]!.scoreBreakdown[0]!.matched).toBe(true);
    });
  });

  describe('text scoring', () => {
    it('city question is always matched (TM already filters by city)', () => {
      const event = makeEvent({ name: 'Jazz Night' });
      const result = scoreEvents([event], {
        questions: [cityQuestion],
        answers: [makeAnswer('city', 'Austin, TX')],
      });
      expect(result[0]!.relevanceScore).toBe(100);
      expect(result[0]!.scoreBreakdown[0]!.matched).toBe(true);
    });

    it('keyword matches event name (case-insensitive)', () => {
      const event = makeEvent({ name: 'Taylor Swift Concert' });
      const result = scoreEvents([event], {
        questions: [keywordQuestion],
        answers: [makeAnswer('keyword', 'taylor swift')],
      });
      expect(result[0]!.relevanceScore).toBe(100);
    });

    it('keyword does not match event name', () => {
      const event = makeEvent({ name: 'Jazz Night' });
      const result = scoreEvents([event], {
        questions: [keywordQuestion],
        answers: [makeAnswer('keyword', 'taylor swift')],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });

    it('empty keyword string scores 0', () => {
      const event = makeEvent({ name: 'Jazz Night' });
      const result = scoreEvents([event], {
        questions: [keywordQuestion],
        answers: [makeAnswer('keyword', '')],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });
  });

  describe('range scoring - budget', () => {
    it('scores 100% when event lowest price is within budget', () => {
      const event = makeEvent({ priceRanges: [{ type: 'standard', currency: 'USD', min: 50, max: 100 }] });
      const result = scoreEvents([event], {
        questions: [budgetQuestion],
        answers: [makeAnswer('budget', { min: 0, max: 100 })],
      });
      expect(result[0]!.relevanceScore).toBe(100);
    });

    it('scores 0% when event lowest price exceeds budget max', () => {
      const event = makeEvent({ priceRanges: [{ type: 'standard', currency: 'USD', min: 150, max: 200 }] });
      const result = scoreEvents([event], {
        questions: [budgetQuestion],
        answers: [makeAnswer('budget', { min: 0, max: 100 })],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });

    it('scores 0% (not matched) when event has no priceRanges', () => {
      const event = makeEvent({ priceRanges: undefined });
      const result = scoreEvents([event], {
        questions: [budgetQuestion],
        answers: [makeAnswer('budget', { min: 0, max: 100 })],
      });
      expect(result[0]!.scoreBreakdown[0]!.matched).toBe(false);
    });

    it('uses the lowest of multiple price ranges', () => {
      const event = makeEvent({
        priceRanges: [
          { type: 'standard', currency: 'USD', min: 80, max: 200 },
          { type: 'vip', currency: 'USD', min: 40, max: 100 },
        ],
      });
      const result = scoreEvents([event], {
        questions: [budgetQuestion],
        answers: [makeAnswer('budget', { min: 0, max: 50 })],
      });
      // lowest price is 40, within 0-50
      expect(result[0]!.relevanceScore).toBe(100);
    });
  });

  describe('range scoring - date-range', () => {
    it('scores 100% when event date falls within range', () => {
      const futureDate = new Date(Date.now() + 7 * 86400000).toISOString();
      const event = makeEvent({ dates: { start: { dateTime: futureDate } } });
      const result = scoreEvents([event], {
        questions: [dateRangeQuestion],
        answers: [makeAnswer('date-range', { min: 0, max: 30 })],
      });
      expect(result[0]!.relevanceScore).toBe(100);
    });

    it('scores 0% when event date is outside range', () => {
      const farFuture = new Date(Date.now() + 60 * 86400000).toISOString();
      const event = makeEvent({ dates: { start: { dateTime: farFuture } } });
      const result = scoreEvents([event], {
        questions: [dateRangeQuestion],
        answers: [makeAnswer('date-range', { min: 0, max: 30 })],
      });
      expect(result[0]!.relevanceScore).toBe(0);
    });

    it('falls back to localDate when dateTime is missing', () => {
      const localDate = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
      const event = makeEvent({ dates: { start: { localDate, dateTime: undefined } } });
      const result = scoreEvents([event], {
        questions: [dateRangeQuestion],
        answers: [makeAnswer('date-range', { min: 0, max: 30 })],
      });
      expect(result[0]!.relevanceScore).toBe(100);
    });

    it('scores not matched when event has no date', () => {
      const event = makeEvent({ dates: { start: { localDate: undefined, dateTime: undefined } } });
      const result = scoreEvents([event], {
        questions: [dateRangeQuestion],
        answers: [makeAnswer('date-range', { min: 0, max: 30 })],
      });
      expect(result[0]!.scoreBreakdown[0]!.matched).toBe(false);
    });
  });

  describe('maxPossibleScore and sorting', () => {
    it('computes maxPossibleScore from answered questions only', () => {
      const event = makeEvent();
      // musicQuestion is NOT answered → its weight is excluded from maxPossibleScore
      // travelDistanceQuestion IS answered and always matched → 100%
      const result = scoreEvents([event], {
        questions: [musicQuestion, travelDistanceQuestion],
        answers: [makeAnswer('travel-distance', '25')],
      });
      expect(result[0]!.relevanceScore).toBe(100);
    });

    it('sorts events by relevance descending', () => {
      const matchingEvent = makeEvent({
        id: 'evt-match',
        name: 'Taylor Swift',
        classifications: [{ segment: { id: 'KZFzniwnSyZfZ7v7nJ', name: 'Music' } }],
      });
      const nonMatchingEvent = makeEvent({
        id: 'evt-no-match',
        name: 'Jazz Night',
        classifications: [{ segment: { id: 'KZFzniwnSyZfZ7v7nE', name: 'Sports' } }],
      });
      const result = scoreEvents([nonMatchingEvent, matchingEvent], {
        questions: [musicQuestion],
        answers: [makeAnswer('category', 'music')],
      });
      expect(result[0]!.id).toBe('evt-match');
      expect(result[1]!.id).toBe('evt-no-match');
    });

    it('includes scoreBreakdown for each answered question', () => {
      const event = makeEvent({
        classifications: [{ segment: { id: 'KZFzniwnSyZfZ7v7nJ', name: 'Music' } }],
      });
      const result = scoreEvents([event], {
        questions: [musicQuestion, travelDistanceQuestion],
        answers: [makeAnswer('category', 'music'), makeAnswer('travel-distance', '25')],
      });
      expect(result[0]!.scoreBreakdown).toHaveLength(2);
      expect(result[0]!.scoreBreakdown[0]!.questionId).toBe('category');
      expect(result[0]!.scoreBreakdown[1]!.questionId).toBe('travel-distance');
    });
  });
});
