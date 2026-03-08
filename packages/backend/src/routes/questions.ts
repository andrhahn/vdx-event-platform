import { Router, type Router as RouterType, Request, Response } from 'express';
import { QuestionConfigModel } from '../models/QuestionConfig.js';
import type { PutQuestionsRequest } from '@vdx/shared';

export const questionsRouter: RouterType = Router();

questionsRouter.get('/', async (_req: Request, res: Response) => {
  const config = await QuestionConfigModel.findOne().lean();
  if (!config) {
    res
      .status(404)
      .json({ error: 'Not Found', message: 'No questions configured', statusCode: 404 });
    return;
  }
  res.json({ version: config.version, questions: config.questions });
});

questionsRouter.put('/', async (req: Request, res: Response) => {
  const body = req.body as PutQuestionsRequest;

  if (!body.questions || !Array.isArray(body.questions)) {
    res
      .status(400)
      .json({ error: 'Bad Request', message: 'questions array is required', statusCode: 400 });
    return;
  }

  if (body.questions.length < 3 || body.questions.length > 5) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'Questions must have between 3 and 5 items',
      statusCode: 400,
    });
    return;
  }

  const existing = await QuestionConfigModel.findOne();

  if (existing) {
    existing.version = (existing.version ?? 0) + 1;
    existing.questions = body.questions as typeof existing.questions;
    await existing.save();
    res.json({ version: existing.version, questions: existing.questions });
  } else {
    const created = await QuestionConfigModel.create({
      version: 1,
      questions: body.questions,
    });
    res.status(201).json({ version: created.version, questions: created.questions });
  }
});
