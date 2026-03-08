import { env } from '../config/env.js';
import type { TicketmasterEvent } from '@vdx/shared';

const TM_BASE = 'https://app.ticketmaster.com/discovery/v2';

interface TmSearchParams {
  keyword?: string;
  classificationId?: string;
  city?: string;
  stateCode?: string;
  radius?: string;
  startDateTime?: string;
  endDateTime?: string;
}

interface TmApiResponse {
  _embedded?: {
    events?: TicketmasterEvent[];
  };
  page?: {
    totalElements: number;
  };
}

export async function searchEvents(params: TmSearchParams): Promise<{
  events: TicketmasterEvent[];
  totalCount: number;
}> {
  const url = new URL(`${TM_BASE}/events.json`);
  url.searchParams.set('apikey', env.TICKETMASTER_API_KEY);
  url.searchParams.set('size', '50');
  url.searchParams.set('unit', 'miles');

  if (params.keyword) url.searchParams.set('keyword', params.keyword);
  if (params.classificationId) url.searchParams.set('classificationId', params.classificationId);
  if (params.city) url.searchParams.set('city', params.city);
  if (params.stateCode) url.searchParams.set('stateCode', params.stateCode);
  if (params.radius) url.searchParams.set('radius', params.radius);
  if (params.startDateTime) url.searchParams.set('startDateTime', params.startDateTime);
  if (params.endDateTime) url.searchParams.set('endDateTime', params.endDateTime);

  const response = await fetch(url.toString());

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Ticketmaster API error ${response.status}: ${text}`);
  }

  const data = (await response.json()) as TmApiResponse;

  return {
    events: data._embedded?.events ?? [],
    totalCount: data.page?.totalElements ?? 0,
  };
}
