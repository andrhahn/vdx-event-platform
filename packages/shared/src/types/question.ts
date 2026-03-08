export type QuestionType = 'single_select' | 'multi_select' | 'range' | 'text';

export interface QuestionOption {
  value: string;
  label: string;
  ticketmasterParam: string;
  scoreWeight?: number;
}

export interface RangeConfig {
  min: number;
  max: number;
  unit: string;
  field: string;
}

export interface QuestionConfig {
  id: string;
  order: number;
  type: QuestionType;
  label: string;
  required: boolean;
  options?: QuestionOption[];
  rangeConfig?: RangeConfig;
  scoringField: string;
  scoreWeight?: number;
  pattern?: string;
  inputMode?: string;
  placeholder?: string;
  maxLength?: number;
}

export interface QuestionConfigDocument {
  version: number;
  questions: QuestionConfig[];
}
