export interface PriceRange {
  type: string;
  currency: string;
  min: number;
  max: number;
}

export interface TicketmasterEvent {
  id: string;
  name: string;
  url: string;
  dates: {
    start: {
      localDate: string;
      localTime?: string;
      dateTime?: string;
    };
  };
  classifications?: Array<{
    segment?: { id: string; name: string };
    genre?: { id: string; name: string };
  }>;
  priceRanges?: PriceRange[];
  images?: Array<{ url: string; ratio?: string; width?: number; height?: number }>;
  _embedded?: {
    venues?: Array<{
      name: string;
      city?: { name: string };
      state?: { name: string; stateCode: string };
      location?: { longitude: string; latitude: string };
    }>;
  };
}

export interface ScoreBreakdown {
  questionId: string;
  label: string;
  matched: boolean;
  weight: number;
  contribution: number;
}

export interface ScoredEvent extends TicketmasterEvent {
  relevanceScore: number;
  scoreBreakdown: ScoreBreakdown[];
}
