import type { ScoredEvent } from '@vdx/shared';
import { EventRow } from './EventRow.js';

interface ResultsTableProps {
  events: ScoredEvent[];
  isLoading: boolean;
}

export function ResultsTable({ events, isLoading }: ResultsTableProps) {
  if (!isLoading && events.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500">No events found. Try adjusting your filters.</p>
      </div>
    );
  }

  return (
    <div className="card p-0">
      {events.map((event) => (
        <EventRow key={event.id} event={event} />
      ))}

      {isLoading && <div className="p-6 text-center text-sm text-gray-500">Loading events...</div>}
    </div>
  );
}
