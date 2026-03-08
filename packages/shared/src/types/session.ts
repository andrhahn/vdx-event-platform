export interface FilterState {
  categories?: string[];
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'relevance' | 'date' | 'price_asc' | 'price_desc';
}

export interface SessionAnswer {
  questionId: string;
  value: string | string[] | { min: number; max: number };
  answeredAt: Date;
}
