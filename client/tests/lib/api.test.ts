import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError, askAssistant, fetchSnapshot, requestBriefing } from '../../src/lib/api.js';

function mockFetch(response: Partial<Response> & { json: () => Promise<unknown> }): void {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('askAssistant', () => {
  it('posts the question and language and returns the parsed answer', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ answer: 'Gate 6', language: 'en', cached: false }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await askAssistant('Where is the accessible gate?', 'en');

    expect(result.answer).toBe('Gate 6');
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({
      question: 'Where is the accessible gate?',
      language: 'en',
    });
  });

  it('throws an ApiError carrying the server message on a 4xx/5xx', async () => {
    mockFetch({
      ok: false,
      json: () => Promise.resolve({ error: { code: 'BAD_REQUEST', message: 'question required' } }),
    });
    const error = await askAssistant('x', 'en').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('BAD_REQUEST');
    expect((error as ApiError).message).toBe('question required');
  });

  it('maps a network failure to a generic ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const error = await askAssistant('x', 'en').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('NETWORK');
  });
});

describe('operations API calls', () => {
  it('fetchSnapshot returns the snapshot payload', async () => {
    mockFetch({
      ok: true,
      json: () =>
        Promise.resolve({
          demo: true,
          revision: '1',
          observedAt: null,
          zones: [
            { id: 'a', name: 'A', capacity: 100, occupancy: 65, densityPct: 65, status: 'busy' },
          ],
          incidents: [],
          sustainability: {
            wasteDivertedPct: 50,
            waterRefillCount: 5,
            energyKwh: 10,
            co2SavedKg: 0,
          },
          generatedAt: '2026-07-12T00:00:00Z',
        }),
    });
    const snapshot = await fetchSnapshot();
    expect(snapshot.generatedAt).toBe('2026-07-12T00:00:00Z');
  });

  it('requestBriefing returns the briefing payload', async () => {
    mockFetch({
      ok: true,
      json: () =>
        Promise.resolve({
          briefing: 'TOP RISKS',
          revision: '1',
          snapshotAt: '2026-07-12T00:00:00Z',
          generatedAt: '2026-07-12T00:00:00Z',
        }),
    });
    const briefing = await requestBriefing();
    expect(briefing.briefing).toBe('TOP RISKS');
  });

  it('maps a non-conforming error response to UNKNOWN error code', async () => {
    mockFetch({
      ok: false,
      json: () => Promise.resolve({ notAnErrorKey: {} }),
    });
    const error = await askAssistant('x', 'en').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('UNKNOWN');
    expect((error as ApiError).message).toContain('service is temporarily unavailable');
  });

  it('maps a null error response to UNKNOWN error code', async () => {
    mockFetch({
      ok: false,
      json: () => Promise.resolve(null),
    });
    const error = await askAssistant('x', 'en').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('UNKNOWN');
  });

  it('maps an error response with non-object error to UNKNOWN', async () => {
    mockFetch({
      ok: false,
      json: () => Promise.resolve({ error: 'not-an-object' }),
    });
    const error = await askAssistant('x', 'en').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('UNKNOWN');
  });
});

it('rejects malformed success responses', async () => {
  mockFetch({ ok: true, json: () => Promise.reject(new Error('invalid')) });
  await expect(fetchSnapshot('sample')).rejects.toMatchObject({ code: 'INVALID_DATA' });
  mockFetch({ ok: true, json: () => Promise.resolve({ answer: '' }) });
  await expect(askAssistant('question', 'en')).rejects.toMatchObject({ code: 'INVALID_DATA' });
});
