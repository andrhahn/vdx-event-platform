import { render, screen } from '@testing-library/react';
import { ResultsTable } from '../../../components/results/ResultsTable.js';
import type { ScoredEvent } from '@vdx/shared';

function makeEvent(id: string): ScoredEvent {
  return {
    id,
    name: `Event ${id}`,
    url: `https://example.com/${id}`,
    dates: { start: { localDate: '2026-06-01' } },
    images: [],
    classifications: [],
    relevanceScore: 80,
    scoreBreakdown: [],
  } as unknown as ScoredEvent;
}

describe('ResultsTable', () => {
  it('renders empty state when no events and not loading', () => {
    render(<ResultsTable events={[]} isLoading={false} />);
    expect(screen.getByText(/No events found/i)).toBeInTheDocument();
  });

  it('renders all events', () => {
    const events = [makeEvent('1'), makeEvent('2'), makeEvent('3')];
    render(<ResultsTable events={events} isLoading={false} />);
    expect(screen.getByText('Event 1')).toBeInTheDocument();
    expect(screen.getByText('Event 2')).toBeInTheDocument();
    expect(screen.getByText('Event 3')).toBeInTheDocument();
  });

  it('shows loading indicator when isLoading is true', () => {
    render(<ResultsTable events={[]} isLoading={true} />);
    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });

  it('does not show empty state while loading', () => {
    render(<ResultsTable events={[]} isLoading={true} />);
    expect(screen.queryByText(/No events found/i)).not.toBeInTheDocument();
  });

  it('shows loading indicator alongside existing events', () => {
    render(<ResultsTable events={[makeEvent('1')]} isLoading={true} />);
    expect(screen.getByText('Event 1')).toBeInTheDocument();
    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });
});
