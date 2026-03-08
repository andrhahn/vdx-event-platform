import type {
  GetQuestionsResponse,
  PutQuestionsRequest,
  PutQuestionsResponse,
  EventSearchParams,
  EventSearchResponse,
} from '@vdx/shared';

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw Object.assign(new Error(err.message ?? 'Request failed'), {
      statusCode: res.status,
      ...err,
    });
  }

  return res.json() as Promise<T>;
}

export const api = {
  questions: {
    get: () => request<GetQuestionsResponse>('/questions'),
    put: (body: PutQuestionsRequest) =>
      request<PutQuestionsResponse>('/questions', { method: 'PUT', body: JSON.stringify(body) }),
  },

  events: {
    search: (body: EventSearchParams) =>
      request<EventSearchResponse>('/events/search', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
};
