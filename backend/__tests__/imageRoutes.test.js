const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Must set NODE_ENV before requiring app so it skips real DB connection
process.env.NODE_ENV = 'test';

const app = require('../server');
const Generation = require('../models/Generation');

// Mock axios so we never hit the real Hugging Face API
jest.mock('axios');
const axios = require('axios');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Generation.deleteMany({});
  jest.clearAllMocks();
});

// ─── POST /api/generate ────────────────────────────────────────────────────────

describe('POST /api/generate', () => {
  it('returns 400 when prompt is missing', async () => {
    const res = await request(app).post('/api/generate').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/prompt is required/i);
  });

  it('returns 400 when prompt is only whitespace', async () => {
    const res = await request(app).post('/api/generate').send({ prompt: '   ' });
    expect(res.status).toBe(400);
  });

  it('returns 400 when prompt exceeds 1000 characters', async () => {
    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: 'a'.repeat(1001) });
    expect(res.status).toBe(400);
  });

  it('returns 201 and saves generation on success', async () => {
    axios.post.mockResolvedValue({ data: Buffer.from('fake-png-bytes') });

    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: 'a sunset over calm ocean waters' });

    expect(res.status).toBe(201);
    expect(res.body.prompt).toBe('a sunset over calm ocean waters');
    expect(res.body.imageData).toMatch(/^data:image\/png;base64,/);
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();

    const saved = await Generation.findById(res.body.id);
    expect(saved).not.toBeNull();
    expect(saved.prompt).toBe('a sunset over calm ocean waters');
  });

  it('trims whitespace from prompt before saving', async () => {
    axios.post.mockResolvedValue({ data: Buffer.from('fake-png') });

    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: '  mountain landscape  ' });

    expect(res.status).toBe(201);
    expect(res.body.prompt).toBe('mountain landscape');
  });

  it('returns 502 when Hugging Face API returns an error', async () => {
    axios.post.mockRejectedValue({ response: { status: 503, data: 'Service unavailable' } });

    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: 'a red apple' });

    expect(res.status).toBe(502);
    expect(res.body.error).toBeDefined();
  });

  it('returns 504 on request timeout', async () => {
    axios.post.mockRejectedValue({ code: 'ECONNABORTED' });

    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: 'a busy city street' });

    expect(res.status).toBe(504);
  });
});

// ─── GET /api/history ─────────────────────────────────────────────────────────

describe('GET /api/history', () => {
  it('returns empty list when no generations exist', async () => {
    const res = await request(app).get('/api/history');
    expect(res.status).toBe(200);
    expect(res.body.generations).toEqual([]);
    expect(res.body.pagination.total).toBe(0);
  });

  it('returns generations sorted newest first', async () => {
    await Generation.create({ prompt: 'first', imageData: 'data:image/png;base64,aaa' });
    await new Promise((r) => setTimeout(r, 20)); // ensure different timestamps
    await Generation.create({ prompt: 'second', imageData: 'data:image/png;base64,bbb' });

    const res = await request(app).get('/api/history');
    expect(res.status).toBe(200);
    expect(res.body.generations[0].prompt).toBe('second');
    expect(res.body.generations[1].prompt).toBe('first');
  });

  it('paginates correctly', async () => {
    for (let i = 0; i < 7; i++) {
      await Generation.create({ prompt: `prompt ${i}`, imageData: 'data:image/png;base64,x' });
    }

    const page1 = await request(app).get('/api/history?page=1&limit=5');
    expect(page1.body.generations).toHaveLength(5);
    expect(page1.body.pagination.pages).toBe(2);
    expect(page1.body.pagination.total).toBe(7);

    const page2 = await request(app).get('/api/history?page=2&limit=5');
    expect(page2.body.generations).toHaveLength(2);
  });

  it('does not return __v field', async () => {
    await Generation.create({ prompt: 'test', imageData: 'data:image/png;base64,x' });
    const res = await request(app).get('/api/history');
    expect(res.body.generations[0].__v).toBeUndefined();
  });
});

// ─── DELETE /api/history/:id ──────────────────────────────────────────────────

describe('DELETE /api/history/:id', () => {
  it('deletes an existing generation and returns 200', async () => {
    const gen = await Generation.create({ prompt: 'delete me', imageData: 'data:image/png;base64,x' });
    const res = await request(app).delete(`/api/history/${gen._id}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
    expect(await Generation.findById(gen._id)).toBeNull();
  });

  it('returns 404 for a non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).delete(`/api/history/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

// ─── GET /health ──────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('returns status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
