import { render, screen } from '@testing-library/react';
import { EventRow } from '../../../components/results/EventRow.js';
import type { ScoredEvent } from '@vdx/shared';

function makeEvent(overrides: Partial<ScoredEvent> = {}): ScoredEvent {
  return {
    id: 'evt-1',
    name: 'Jazz Night',
    url: 'https://example.com/jazz',
    dates: { start: { localDate: '2026-06-15', dateTime: '2026-06-15T20:00:00Z' } },
    images: [{ url: 'https://example.com/img.jpg', ratio: '16_9', width: 640, height: 360 }],
    priceRanges: [{ min: 25, max: 75, currency: 'USD', type: 'standard' }],
    classifications: [],
    _embedded: {
      venues: [
        {
          name: 'Blue Note',
          city: { name: 'New York' },
          state: { stateCode: 'NY' },
        },
      ],
    },
    relevanceScore: 80,
    scoreBreakdown: [],
    ...overrides,
  } as unknown as ScoredEvent;
}

describe('EventRow', () => {
  it('renders the event name as a link', () => {
    render(<EventRow event={makeEvent()} />);
    const link = screen.getByRole('link', { name: 'Jazz Night' });
    expect(link).toHaveAttribute('href', 'https://example.com/jazz');
  });

  it('renders formatted event date', () => {
    render(<EventRow event={makeEvent()} />);
    expect(screen.getByText(/Jun/)).toBeInTheDocument();
  });

  it('renders venue name and location', () => {
    render(<EventRow event={makeEvent()} />);
    expect(screen.getByText(/Blue Note/)).toBeInTheDocument();
    expect(screen.getByText(/New York/)).toBeInTheDocument();
  });

  it('renders price range', () => {
    render(<EventRow event={makeEvent()} />);
    expect(screen.getByText(/\$25/)).toBeInTheDocument();
    expect(screen.getByText(/\$75/)).toBeInTheDocument();
  });

  it('renders score badge', () => {
    render(<EventRow event={makeEvent()} />);
    expect(screen.getByText('80% match')).toBeInTheDocument();
  });

  it('renders event image when available', () => {
    render(<EventRow event={makeEvent()} />);
    const img = screen.getByRole('img', { name: 'Jazz Night' });
    expect(img).toHaveAttribute('src', 'https://example.com/img.jpg');
  });

  it('renders without crashing when optional fields are missing', () => {
    const event = makeEvent({
      images: [],
      priceRanges: undefined,
      _embedded: undefined,
    });
    render(<EventRow event={event} />);
    expect(screen.getByText('Jazz Night')).toBeInTheDocument();
  });
});
