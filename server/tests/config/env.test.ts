import { describe, expect, it } from 'vitest';

import { loadEnv } from '../../src/config/env.js';

const VALID_ENV = { GEMINI_API_KEY: 'key' };

describe('loadEnv', () => {
  it('applies documented defaults when optional variables are absent', () => {
    const env = loadEnv(VALID_ENV);
    expect(env.PORT).toBe(8080);
    expect(env.NODE_ENV).toBe('development');
    expect(env.GEMINI_MODEL).toBe('gemini-3.5-flash-lite');
    expect(env.TELEMETRY_SIM_ENABLED).toBe(false);
  });

  it('parses PORT as a number and TELEMETRY_SIM_ENABLED=false as a boolean', () => {
    const env = loadEnv({ ...VALID_ENV, PORT: '9090', TELEMETRY_SIM_ENABLED: 'false' });
    expect(env.PORT).toBe(9090);
    expect(env.TELEMETRY_SIM_ENABLED).toBe(false);
  });

  it('allows local guidance without a key and rejects placeholder production keys', () => {
    expect(loadEnv({}).GEMINI_API_KEY).toBe('');
    expect(() => loadEnv({ NODE_ENV: 'production', GEMINI_API_KEY: 'test-key' })).toThrowError(
      /GEMINI_API_KEY/,
    );
  });

  it('rejects a non-numeric PORT', () => {
    expect(() => loadEnv({ ...VALID_ENV, PORT: 'not-a-port' })).toThrowError(/PORT/);
  });

  it('rejects an unknown LOG_LEVEL', () => {
    expect(() => loadEnv({ ...VALID_ENV, LOG_LEVEL: 'verbose' })).toThrowError(/LOG_LEVEL/);
  });
});

it('normalizes the retired Flash alias and preserves explicit model choices', () => {
  expect(loadEnv({ GEMINI_MODEL: 'gemini-2.5-flash' }).GEMINI_MODEL).toBe('gemini-3.5-flash-lite');
  expect(loadEnv({ GEMINI_MODEL: 'custom' }).GEMINI_MODEL).toBe('custom');
});
