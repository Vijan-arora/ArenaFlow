import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppError } from '../../src/lib/app-error.js';

const generateContentMock = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent: generateContentMock };
  },
}));

const { generateText } = await import('../../src/lib/gemini.js');

describe('generateText', () => {
  beforeEach(() => {
    generateContentMock.mockReset();
  });

  it('returns trimmed model text on success', async () => {
    generateContentMock.mockResolvedValue({ text: '  Gate 6 is step-free.  ' });
    await expect(generateText('prompt')).resolves.toBe('Gate 6 is step-free.');
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it('retries once after a transient failure and then succeeds', async () => {
    generateContentMock
      .mockRejectedValueOnce(new Error('socket hang up'))
      .mockResolvedValue({ text: 'answer' });
    await expect(generateText('prompt')).resolves.toBe('answer');
    expect(generateContentMock).toHaveBeenCalledTimes(2);
  });

  it('maps repeated failures to a 502 AppError with a sanitized message', async () => {
    generateContentMock.mockRejectedValue(new Error('internal quota detail'));
    const error = await generateText('prompt').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(502);
    expect((error as AppError).message).not.toContain('quota');
  });

  it('treats an empty model response as an upstream failure', async () => {
    generateContentMock.mockResolvedValue({ text: '' });
    const error = await generateText('prompt').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(502);
  });
});

it('does not retry permanent provider errors', async () => {
  generateContentMock
    .mockReset()
    .mockRejectedValue(Object.assign(new Error('bad request'), { status: 400 }));
  await expect(generateText('question')).rejects.toMatchObject({ statusCode: 502 });
  expect(generateContentMock).toHaveBeenCalledTimes(1);
});
it('skips generation without a key', async () => {
  const { env } = await import('../../src/config/env.js');
  const key = env.GEMINI_API_KEY;
  try {
    env.GEMINI_API_KEY = '';
    await expect(generateText('question')).rejects.toMatchObject({ code: 'AI_DISABLED' });
  } finally {
    env.GEMINI_API_KEY = key;
  }
});
