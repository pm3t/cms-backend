import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import app from '../app';
import { createRateLimiter } from '../presentation/middlewares/rateLimit.middleware';
import { getUploadUrl } from '../presentation/middlewares/upload.middleware';

let server: http.Server;
let baseUrl: string;

describe('Eklesia Backend API Smoke Tests', () => {
  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  test('GET /health returns 200 OK with timestamp', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.status, 'ok');
    assert.ok(typeof body.timestamp === 'string');
  });

  test('Protected tenant routes reject unauthenticated requests with 401', async () => {
    const protectedEndpoints = [
      '/api/members',
      '/api/members/map',
      '/api/members/rayons',
      '/api/finance/categories',
      '/api/events',
      '/api/super-admin/tenants',
    ];

    for (const ep of protectedEndpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.equal(
        res.status,
        401,
        `Expected 401 for unauthenticated GET ${ep}, got ${res.status}`
      );
    }
  });

  test('Protected routes reject tampered/invalid JWT tokens with 401 or 403', async () => {
    const res = await fetch(`${baseUrl}/api/members/rayons`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.ok(res.status === 401 || res.status === 403, `Expected 401/403, got ${res.status}`);
  });

  test('Rate limiter enforces max requests and returns HTTP 429 with Retry-After', async () => {
    const miniApp = express();
    miniApp.use(
      createRateLimiter({
        windowMs: 60_000,
        max: 2,
        keyPrefix: 'smoke-test',
        message: 'Rate limit exceeded',
      })
    );
    miniApp.get('/ping', (_req, res) => res.json({ ok: true }));

    const miniServer = await new Promise<http.Server>((resolve) => {
      const s = miniApp.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = miniServer.address() as { port: number };
    const url = `http://127.0.0.1:${addr.port}/ping`;

    try {
      const r1 = await fetch(url);
      assert.equal(r1.status, 200);
      assert.equal(r1.headers.get('x-ratelimit-remaining'), '1');

      const r2 = await fetch(url);
      assert.equal(r2.status, 200);
      assert.equal(r2.headers.get('x-ratelimit-remaining'), '0');

      const r3 = await fetch(url);
      assert.equal(r3.status, 429);
      assert.ok(Number(r3.headers.get('retry-after')) >= 1);
    } finally {
      await new Promise<void>((resolve) => miniServer.close(() => resolve()));
    }
  });

  test('getUploadUrl resolves local path and S3/Backblaze URLs cleanly', () => {
    assert.equal(getUploadUrl(null, '/uploads/a.png'), '');
    assert.equal(getUploadUrl({ filename: 'a.png' }, '/uploads/member-photos/a.png'), '/uploads/member-photos/a.png');
    assert.equal(
      getUploadUrl(
        { location: 'https://cdn.example.com/member-photos/pic.jpg', key: 'member-photos/pic.jpg' },
        '/uploads/member-photos/pic.jpg'
      ),
      'https://cdn.example.com/member-photos/pic.jpg'
    );
  });
});
