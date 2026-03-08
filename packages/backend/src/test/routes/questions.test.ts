import { jest } from '@jest/globals';

jest.unstable_mockModule('../../models/QuestionConfig.js', () => ({
  QuestionConfigModel: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

const { QuestionConfigModel } = await import('../../models/QuestionConfig.js');
const { createApp } = await import('../../app.js');

import request from 'supertest';

type MockFn = ReturnType<typeof jest.fn>;
const mockFindOne = QuestionConfigModel.findOne as unknown as MockFn;
const mockCreate = QuestionConfigModel.create as unknown as MockFn;

const app = createApp();

const minimalQuestions = [
  { id: 'q1', label: 'Q1', type: 'single_select', options: [] },
  { id: 'q2', label: 'Q2', type: 'text' },
  { id: 'q3', label: 'Q3', type: 'range' },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/questions', () => {
  it('returns 404 when no config exists', async () => {
    mockFindOne.mockReturnValue({ lean: jest.fn<() => Promise<null>>().mockResolvedValue(null) });

    const res = await request(app).get('/api/questions');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: 'Not Found', statusCode: 404 });
  });

  it('returns version and questions when config exists', async () => {
    mockFindOne.mockReturnValue({
      lean: jest.fn<() => Promise<unknown>>().mockResolvedValue({ version: 3, questions: minimalQuestions }),
    });

    const res = await request(app).get('/api/questions');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ version: 3, questions: minimalQuestions });
  });
});

describe('PUT /api/questions', () => {
  it('returns 400 when questions field is missing', async () => {
    const res = await request(app).put('/api/questions').send({});
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'Bad Request', message: 'questions array is required' });
  });

  it('returns 400 when questions is not an array', async () => {
    const res = await request(app).put('/api/questions').send({ questions: 'not-an-array' });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'Bad Request', message: 'questions array is required' });
  });

  it('returns 400 when fewer than 3 questions provided', async () => {
    const res = await request(app)
      .put('/api/questions')
      .send({ questions: minimalQuestions.slice(0, 2) });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'Bad Request', message: 'Questions must have between 3 and 5 items' });
  });

  it('returns 400 when more than 5 questions provided', async () => {
    const sixQuestions = Array.from({ length: 6 }, (_, i) => ({
      id: `q${i}`,
      label: `Q${i}`,
      type: 'text',
    }));
    const res = await request(app).put('/api/questions').send({ questions: sixQuestions });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: 'Bad Request', message: 'Questions must have between 3 and 5 items' });
  });

  it('creates new config with version 1 and returns 201 when none exists', async () => {
    mockFindOne.mockResolvedValue(null);
    mockCreate.mockResolvedValue({ version: 1, questions: minimalQuestions });

    const res = await request(app).put('/api/questions').send({ questions: minimalQuestions });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ version: 1, questions: minimalQuestions });
    expect(mockCreate).toHaveBeenCalledWith({ version: 1, questions: minimalQuestions });
  });

  it('updates existing config, increments version, and returns 200', async () => {
    const mockSave = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const existingDoc = { version: 2, questions: [], save: mockSave };
    mockFindOne.mockResolvedValue(existingDoc);

    const res = await request(app).put('/api/questions').send({ questions: minimalQuestions });
    expect(res.status).toBe(200);
    expect(res.body.version).toBe(3);
    expect(mockSave).toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('increments version from 0 to 1', async () => {
    const mockSave = jest.fn<() => Promise<void>>().mockResolvedValue(undefined);
    mockFindOne.mockResolvedValue({ version: 0, questions: [], save: mockSave });

    const res = await request(app).put('/api/questions').send({ questions: minimalQuestions });
    expect(res.status).toBe(200);
    expect(res.body.version).toBe(1);
  });

  it('accepts exactly 3 questions (lower boundary)', async () => {
    mockFindOne.mockResolvedValue(null);
    mockCreate.mockResolvedValue({ version: 1, questions: minimalQuestions });

    const res = await request(app).put('/api/questions').send({ questions: minimalQuestions });
    expect(res.status).toBe(201);
  });

  it('accepts exactly 5 questions (upper boundary)', async () => {
    const fiveQuestions = Array.from({ length: 5 }, (_, i) => ({
      id: `q${i}`,
      label: `Q${i}`,
      type: 'text',
    }));
    mockFindOne.mockResolvedValue(null);
    mockCreate.mockResolvedValue({ version: 1, questions: fiveQuestions });

    const res = await request(app).put('/api/questions').send({ questions: fiveQuestions });
    expect(res.status).toBe(201);
  });
});
