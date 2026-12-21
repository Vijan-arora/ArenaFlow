import { buildApp } from './app.js';
import { env } from './config/env.js';
import { ensureSeeded } from './features/operations/service.js';
import { logger } from './lib/logger.js';

// Only the demo owns sample records. Production feeds are read-only.
if (!env.STAFF_TOKEN) {
  // A temporary storage outage must not take the public guide down.
  await ensureSeeded().catch(() => {
    logger.warn('Demo initialization unavailable. Check the Firestore connection.');
  });
}
buildApp().listen(env.PORT, () => {
  logger.info({ port: env.PORT, nodeEnv: env.NODE_ENV }, 'ArenaFlow server listening');
});
