import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppError } from '../../src/lib/app-error.js';
import { validateBody, validateQuery, VALIDATED_QUERY_KEY } from '../../src/middleware/validate.js';

describe('validate middleware', () => {
  const schema = z.object({
    id: z.string().min(1, 'ID is required'),
    count: z.number().int().optional(),
  });

  describe('validateBody', () => {
    it('should parse body successfully and call next()', () => {
      const req = { body: { id: 'test-123', count: 5 } } as unknown as Request;
      const res = {} as Response;
      const next = vi.fn();

      validateBody(schema)(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(req.body).toEqual({ id: 'test-123', count: 5 });
    });

    it('should forward badRequest AppError if body validation fails', () => {
      const req = { body: { id: '', count: 5 } } as unknown as Request; // empty id
      const res = {} as Response;
      const next = vi.fn();

      validateBody(schema)(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      const err = next.mock.calls[0]![0];
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(400);
      expect((err as AppError).message).toContain('id: ID is required');
    });
  });

  describe('validateQuery', () => {
    it('should parse query successfully, store on res.locals, and call next()', () => {
      const req = { query: { id: 'test-123' } } as unknown as Request;
      const res = { locals: {} } as Response;
      const next = vi.fn();

      validateQuery(schema)(req, res, next);

      expect(next).toHaveBeenCalledWith();
      expect(res.locals[VALIDATED_QUERY_KEY]).toEqual({ id: 'test-123' });
    });

    it('should forward badRequest AppError if query validation fails', () => {
      const req = { query: {} } as unknown as Request; // missing id
      const res = { locals: {} } as Response;
      const next = vi.fn();

      validateQuery(schema)(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      const err = next.mock.calls[0]![0];
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(400);
    });
  });

  describe('firstIssue edge cases', () => {
    it('should return "Invalid request" if error has no issues', () => {
      // Create a Zod error with empty issues array
      const zodError = new z.ZodError([]);

      const req = { body: {} } as unknown as Request;
      const res = {} as Response;
      const next = vi.fn();

      const customSchema = {
        safeParse: () => ({ success: false, error: zodError }),
      } as unknown as z.ZodTypeAny;

      validateBody(customSchema)(req, res, next);
      expect(next).toHaveBeenCalledTimes(1);
      const err = next.mock.calls[0]![0];
      expect((err as AppError).message).toBe('Invalid request');

    });
  });
});
