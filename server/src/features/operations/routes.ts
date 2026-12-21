import { timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env.js';
// HTTP surface of the operations feature.
import { Router } from 'express';

import { genAiLimiter } from '../../middleware/rate-limit.js';
import { generateBriefing } from './briefing.js';
import { getSnapshot } from './service.js';

/** Router mounted at /api/operations. */
export const operationsRoutes: Router = Router();

operationsRoutes.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  if (env.STAFF_TOKEN) {
    const expected = Buffer.from('Bearer ' + env.STAFF_TOKEN);
    const provided = Buffer.from(req.get('Authorization') ?? '');
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      res
        .status(401)
        .json({ error: { code: 'STAFF_ONLY', message: 'Enter your staff access token.' } });
      return;
    }
  }
  next();
});

operationsRoutes.get('/snapshot', (_req, res, next) => {
  getSnapshot()
    .then((snapshot) => res.json(snapshot))
    .catch((error: unknown) => {
      next(error);
    });
});

operationsRoutes.post('/briefing', genAiLimiter, (_req, res, next) => {
  generateBriefing()
    .then((briefing) => res.json(briefing))
    .catch((error: unknown) => {
      next(error);
    });
});
