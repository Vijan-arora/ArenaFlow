// Central error handling: the only place that turns errors into HTTP
// responses. Handlers throw; this middleware logs and sanitizes.
import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../lib/app-error.js';
import { logger } from '../lib/logger.js';

const INTERNAL_ERROR_MESSAGE = 'Something went wrong on our side. Please try again.';

/** 404 handler for unmatched routes, forwarded to the error handler. */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`No route matches ${req.method} ${req.path}`));
}

function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error && 'type' in error) {
    if (error.type === 'entity.parse.failed') return AppError.badRequest('Malformed JSON.');
    if (error.type === 'entity.too.large')
      return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request too large.');
  }
  return new AppError(500, 'INTERNAL', INTERNAL_ERROR_MESSAGE);
}

/** Express error middleware: structured log + sanitized JSON body. */
export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const appError = normalizeError(error);
  logger.error(
    {
      code: appError.code,
      statusCode: appError.statusCode,
      method: req.method,
      path: req.path,
      reason: appError.message,
      requestId: res.getHeader?.('X-Request-Id'),
    },
    'Request failed',
  );

  // AppError messages are authored and safe to expose; anything unexpected
  // (code INTERNAL) is replaced so internals never leak to clients.
  const clientMessage = appError.code === 'INTERNAL' ? INTERNAL_ERROR_MESSAGE : appError.message;
  res.status(appError.statusCode).json({ error: { code: appError.code, message: clientMessage } });
}
