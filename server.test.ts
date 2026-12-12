import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp, createRateLimiter } from './server';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('Failed to bind ephemeral port');
  }
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('GET /api/health and /api/architecture/pipeline return expected payloads', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.service, 'drpulse-360-portal');

    const pipeRes = await fetch(`${baseUrl}/api/architecture/pipeline`);
    assert.equal(pipeRes.status, 200);
    const pipeData = await pipeRes.json();
    assert.equal(pipeData.stages.length, 5);
    assert.equal(pipeData.stages[0].id, 'intake-subtitles');
  });
});

test('GET /api/catalog filters products by category and search query', async () => {
  await withServer(async (baseUrl) => {
    const resAll = await fetch(`${baseUrl}/api/catalog`);
    assert.equal(resAll.status, 200);
    const allData = await resAll.json();
    assert.equal(allData.products.length, 8);
    assert.equal(allData.totalCatalogCount, 8);

    const resAi = await fetch(`${baseUrl}/api/catalog?category=${encodeURIComponent('AI & Automation')}`);
    assert.equal(resAi.status, 200);
    const aiData = await resAi.json();
    assert.equal(aiData.products.length, 4);

    const resSearch = await fetch(`${baseUrl}/api/catalog?q=subtitle`);
    assert.equal(resSearch.status, 200);
    const searchData = await resSearch.json();
    assert.ok(searchData.products.length >= 2);
  });
});

test('POST /api/inquiries validates payload and stores valid submissions', async () => {
  await withServer(async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'A', workEmail: 'not-an-email', organization: '' }),
    });
    assert.equal(badRes.status, 400);
    const badJson = await badRes.json();
    assert.ok(badJson.fields?.fullName);
    assert.ok(badJson.fields?.workEmail);
    assert.ok(badJson.fields?.organization);

    const okRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Aarav Mehta',
        workEmail: 'aarav@broadcast.sg',
        organization: 'Pacific Media Group',
        productInterest: 'Subtitle Management & Studio',
        notes: 'Evaluating multi-tenant subtitling.',
      }),
    });
    assert.equal(okRes.status, 201);
    const okJson = await okRes.json();
    assert.match(okJson.referenceId, /^DRP-\d{4}-[0-9A-F]{6}$/);
    assert.equal(okJson.organization, 'Pacific Media Group');
  });
});

test('POST /api/demo-launch/:productId issues SSO session or returns 404', async () => {
  await withServer(async (baseUrl) => {
    const okRes = await fetch(`${baseUrl}/api/demo-launch/subtitle-management`, {
      method: 'POST',
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.productId, 'subtitle-management');
    assert.match(okJson.sessionCode, /^SSO-[0-9A-F]{8}$/);
    assert.equal(okJson.autoSignInSupported, true);

    const notFoundRes = await fetch(`${baseUrl}/api/demo-launch/unknown-product`, {
      method: 'POST',
    });
    assert.equal(notFoundRes.status, 404);
  });
});

test('API enforces security headers, rejects malformed JSON cleanly, and returns JSON 404 on unknown routes', async () => {
  await withServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.headers.get('x-powered-by'), null);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');

    const badJsonRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad-json',
    });
    assert.equal(badJsonRes.status, 400);
    const badJsonBody = await badJsonRes.json();
    assert.equal(badJsonBody.error, 'Invalid JSON request body.');

    const unknownApi = await fetch(`${baseUrl}/api/non-existent`);
    assert.equal(unknownApi.status, 404);
    const unknownBody = await unknownApi.json();
    assert.equal(unknownBody.error, 'API route not found.');

    assert.equal(healthRes.headers.get('cache-control'), 'no-store');
    assert.match(healthRes.headers.get('content-security-policy') || '', /frame-ancestors \*/);
  });
});

test('createRateLimiter permits requests within limit and blocks excess calls within window', () => {
  let now = 1000;
  const allow = createRateLimiter({ maxRequests: 2, windowMs: 60_000, now: () => now });
  assert.equal(allow('10.0.0.1'), true);
  assert.equal(allow('10.0.0.1'), true);
  assert.equal(allow('10.0.0.1'), false);
  assert.equal(allow('10.0.0.2'), true);

  now += 61_000;
  assert.equal(allow('10.0.0.1'), true);
});
