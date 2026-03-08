import { QuestionConfigModel } from '../models/QuestionConfig.js';
import type { QuestionConfig } from '@vdx/shared';

const DEFAULT_QUESTIONS: QuestionConfig[] = [
  {
    id: 'city',
    order: 1,
    type: 'text',
    label: 'What city and state are you searching?',
    required: true,
    scoringField: '',
    placeholder: 'e.g. New York, NY',
  },
  {
    id: 'travel-distance',
    order: 2,
    type: 'single_select',
    label: 'How far are you willing to travel?',
    required: true,
    options: [
      { value: '10', label: 'Within 10 miles', ticketmasterParam: '10' },
      { value: '25', label: 'Within 25 miles', ticketmasterParam: '25' },
      { value: '50', label: 'Within 50 miles', ticketmasterParam: '50' },
      { value: '100', label: 'Within 100 miles', ticketmasterParam: '100' },
    ],
    scoringField: '',
  },
  {
    id: 'date-range',
    order: 3,
    type: 'range',
    label: 'When are you looking to go?',
    required: false,
    rangeConfig: {
      min: 0,
      max: 365,
      unit: 'days',
      field: 'dates.start.dateTime',
    },
    scoringField: 'dates.start.dateTime',
    scoreWeight: 15,
  },
  {
    id: 'keyword',
    order: 4,
    type: 'text',
    label: 'Any specific artist, team, or show in mind?',
    required: false,
    scoringField: 'name',
    scoreWeight: 20,
    placeholder: 'e.g. Taylor Swift, Yankees, Hamilton',
  },
  {
    id: 'budget',
    order: 5,
    type: 'range',
    label: "What's your budget per ticket?",
    required: false,
    rangeConfig: {
      min: 0,
      max: 500,
      unit: 'USD',
      field: 'priceRanges.min',
    },
    scoringField: 'priceRanges',
    scoreWeight: 10,
  },
];

export async function seedQuestions(): Promise<void> {
  const existing = await QuestionConfigModel.countDocuments();
  if (existing > 0) {
    console.log('[seed] Questions already exist, skipping seed');
    return;
  }

  await QuestionConfigModel.create({
    version: 1,
    questions: DEFAULT_QUESTIONS,
  });

  console.log('[seed] Seeded default questions');
}
