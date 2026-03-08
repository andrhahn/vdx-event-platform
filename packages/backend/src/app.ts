import express, { type Express } from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { questionsRouter } from './routes/questions.js';
import { eventsRouter } from './routes/events.js';

export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  app.use('/api/questions', questionsRouter);
  app.use('/api/events', eventsRouter);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Global error handler (Express 5 supports async error handlers natively)
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ): void => {
      console.error('[error]', err);
      res
        .status(500)
        .json({ error: 'Internal Server Error', message: err.message, statusCode: 500 });
    }
  );

  return app;
}
