import type { ScoredEvent } from '@vdx/shared';
import { ScoreBreakdown } from './ScoreBreakdown.js';

interface EventRowProps {
  event: ScoredEvent;
}

export function EventRow({ event }: EventRowProps) {
  const venue = event._embedded?.venues?.[0];
  const image = event.images?.find((i) => i.ratio === '16_9') ?? event.images?.[0];
  const price = event.priceRanges?.[0];
  const date = event.dates.start.localDate;

  return (
    <div className="flex gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 first:rounded-t-lg last:rounded-b-lg">
      {image && (
        <img
          src={image.url}
          alt={event.name}
          className="w-20 h-14 object-cover rounded-lg shrink-0"
        />
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gray-900 hover:text-indigo-600 truncate"
          >
            {event.name}
          </a>
          <ScoreBreakdown score={event.relevanceScore} breakdown={event.scoreBreakdown} />
        </div>

        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-500">
          {date && (
            <span>
              {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          )}
          {venue && (
            <span>
              {venue.name}
              {venue.city ? `, ${venue.city.name}` : ''}
              {venue.state ? `, ${venue.state.stateCode}` : ''}
            </span>
          )}
          {price && (
            <span>
              ${price.min}
              {price.max > price.min ? ` – $${price.max}` : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
