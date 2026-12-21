import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { GEMINI_MAX_OUTPUT_TOKENS, GEMINI_TIMEOUT_MS } from '../config/constants.js';
import { AppError } from './app-error.js';
import { logger } from './logger.js';

let client: GoogleGenAI | undefined;

/** Keep provider errors out of logs because they can include request data. */
function providerStatus(error: unknown): number | undefined {
  return error instanceof Error && 'status' in error && typeof error.status === 'number'
    ? error.status
    : undefined;
}

export async function generateText(prompt: string): Promise<string> {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(503, 'AI_DISABLED', 'AI is off for this demo.');
  }
  client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await client.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: prompt,
        config: {
          maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
          abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
        },
      });
      const text = response.text?.trim();
      if (text) return text;
      logger.warn({ model: env.GEMINI_MODEL }, 'Empty Gemini response');
      break;
    } catch (error) {
      const status = providerStatus(error);
      logger.warn({ status, model: env.GEMINI_MODEL, attempt }, 'Gemini generation failed');
      if (status !== undefined && status < 500) break;
    }
  }
  throw AppError.upstreamFailure('gemini', 'The AI service is temporarily unavailable.');
}
