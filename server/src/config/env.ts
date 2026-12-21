// Crash-fast environment validation: the process refuses to start with a
// malformed configuration instead of failing on the first request.
import { z } from 'zod';

import { DEFAULT_PORT } from './constants.js';

const booleanFlag = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
    GEMINI_API_KEY: z.string().trim().default(''),
    GEMINI_MODEL: z
      .string()
      .trim()
      .min(1)
      .default('gemini-3.5-flash-lite')
      .transform((model) => (model === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : model)),
    STAFF_TOKEN: z.string().trim().min(32).optional(),
    GOOGLE_CLOUD_PROJECT: z.string().optional(),
    ALLOWED_ORIGINS: z.string().default(''),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    TELEMETRY_SIM_ENABLED: booleanFlag,
    USE_FAKE_FIRESTORE: booleanFlag.default(true),
  })
  .refine(
    (config) =>
      config.NODE_ENV === 'test' ||
      !['test-key', 'your-gemini-api-key'].includes(config.GEMINI_API_KEY),
    {
      path: ['GEMINI_API_KEY'],
      message: 'Remove placeholder keys or configure a real key.',
    },
  );

/** Validated application configuration derived from process.env. */
export type Env = z.infer<typeof envSchema>;

/**
 * Parses and validates environment variables.
 *
 * @param source - Raw variables, injectable for tests.
 * @throws Error listing every invalid variable when validation fails.
 */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const envValidationResult = envSchema.safeParse(source);
  if (!envValidationResult.success) {
    const details = envValidationResult.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration — ${details}`);
  }
  return envValidationResult.data;
}

/** Configuration validated once at module load. */
export const env: Env = loadEnv();
