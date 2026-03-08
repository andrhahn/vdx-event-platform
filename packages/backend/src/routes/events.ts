import { Router, type Router as RouterType, Request, Response } from 'express';
import { QuestionConfigModel } from '../models/QuestionConfig.js';
import { searchEvents } from '../services/ticketmaster.js';
import { scoreEvents } from '../services/scoring.js';
import type { EventSearchParams, SessionAnswer, QuestionConfig } from '@vdx/shared';

export const eventsRouter: RouterType = Router();

eventsRouter.post('/search', async (req: Request, res: Response) => {
  const body = req.body as EventSearchParams;

  const answers: SessionAnswer[] = body.answers ?? [];

  const tmParams: Parameters<typeof searchEvents>[0] = {};

  if (body.category) tmParams.classificationId = body.category;

  // Extract Ticketmaster params from answers
  for (const answer of answers) {
    if (answer.questionId === 'city' && typeof answer.value === 'string') {
      const parts = answer.value.split(/,\s*|\s+(?=[A-Z]{2}$)/);
      const [cityPart, statePart] = parts;
      if (cityPart) tmParams.city = cityPart.trim();
      if (statePart) tmParams.stateCode = statePart.trim();
    } else if (answer.questionId === 'travel-distance' && typeof answer.value === 'string') {
      tmParams.radius = answer.value;
    } else if (
      answer.questionId === 'keyword' &&
      typeof answer.value === 'string' &&
      answer.value.trim()
    ) {
      tmParams.keyword = answer.value.trim();
    } else if (
      answer.questionId === 'date-range' &&
      typeof answer.value === 'object' &&
      !Array.isArray(answer.value)
    ) {
      const { min, max } = answer.value as { min: number; max: number };
      const toIso = (days: number) =>
        new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
      tmParams.startDateTime = `${toIso(min)}T00:00:00Z`;
      tmParams.endDateTime = `${toIso(max)}T23:59:59Z`;
    }
  }

  // Filter panel dates take precedence over date-range answer
  if (body.startDate) tmParams.startDateTime = `${body.startDate}T00:00:00Z`;
  if (body.endDate) tmParams.endDateTime = `${body.endDate}T23:59:59Z`;

  const questionConfig = await QuestionConfigModel.findOne().lean();
  const questions: QuestionConfig[] = questionConfig ? questionConfig.questions : [];

  const { events: rawEvents, totalCount } = await searchEvents(tmParams);

  // Filter by price — filter panel takes precedence over budget answer
  const budgetAnswer = answers.find((a) => a.questionId === 'budget');
  const priceFilter =
    body.minPrice !== undefined || body.maxPrice !== undefined
      ? { min: body.minPrice ?? 0, max: body.maxPrice ?? Infinity }
      : budgetAnswer && typeof budgetAnswer.value === 'object' && !Array.isArray(budgetAnswer.value)
        ? (budgetAnswer.value as { min: number; max: number })
        : null;

  let filtered = rawEvents;
  if (priceFilter) {
    filtered = rawEvents.filter((e) => {
      if (!e.priceRanges || e.priceRanges.length === 0) return true;
      const lowestPrice = Math.min(...e.priceRanges.map((p) => p.min));
      return lowestPrice >= priceFilter.min && lowestPrice <= priceFilter.max;
    });
  }

  const scored = scoreEvents(filtered, { questions, answers });

  const maxPossibleScore = questions.reduce((sum, q) => {
    if (!answers.some((a) => a.questionId === q.id)) return sum;
    if (q.type === 'single_select' && q.options) {
      return sum + Math.max(...q.options.map((o) => o.scoreWeight ?? 0));
    }
    if (q.type === 'text') return sum + (q.scoreWeight ?? 0);
    if (q.type === 'range') return sum + (q.scoreWeight ?? 0);
    return sum;
  }, 0);

  res.json({
    events: scored,
    totalCount,
    scoringMeta: {
      maxPossibleScore,
      answeredQuestions: answers.length,
    },
  });
});
