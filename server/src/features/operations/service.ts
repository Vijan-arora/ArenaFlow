import { createHash } from 'node:crypto';
import { TELEMETRY_TICK_MS } from '../../config/constants.js';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/app-error.js';
import { COLLECTIONS, getFirestore, SUSTAINABILITY_DOC_ID } from '../../lib/firestore.js';
import { nextOccupancy, toZoneOccupancy } from './crowd.js';
import { BASELINE_INCIDENTS, BASELINE_SUSTAINABILITY, BASELINE_ZONES } from './seed-data.js';
import type { Incident, OpsSnapshot, SustainabilityMetrics, ZoneRecord } from './types.js';

// Only fill gaps in the dedicated sample namespace. Never write to the staff feed.
export async function ensureSeeded(): Promise<void> {
  if (env.STAFF_TOKEN) return;
  const db = getFirestore();
  const batch = db.batch();
  const seeds = [
    ...BASELINE_ZONES.map((row) => ({ collection: COLLECTIONS.zones, id: row.id, row })),
    ...BASELINE_INCIDENTS.map((row) => ({ collection: COLLECTIONS.incidents, id: row.id, row })),
    {
      collection: COLLECTIONS.sustainability,
      id: SUSTAINABILITY_DOC_ID,
      row: BASELINE_SUSTAINABILITY,
    },
  ];
  await Promise.all(
    seeds.map(async ({ collection, id, row }) => {
      const ref = db.collection(collection).doc(id);
      if (!(await ref.get()).exists) batch.set(ref, row);
    }),
  );
  await batch.commit();
}

// A time bucket gives all replicas the same simulation without background writes.
export function projectDemo(
  zones: ZoneRecord[],
  metrics: SustainabilityMetrics,
  minute: number,
): void {
  for (const zone of zones) {
    const phase = Array.from(zone.id).reduce((sum, c) => sum + c.charCodeAt(0), 0);
    zone.occupancy = nextOccupancy(zone, () => (1 + Math.sin(minute / 3 + phase)) / 2);
  }
  metrics.waterRefillCount += (minute % 1440) * 12;
}

export async function getSnapshot(): Promise<OpsSnapshot> {
  const db = getFirestore();
  const [zoneDocs, incidentDocs, metricsDoc] = await Promise.all([
    db.collection(COLLECTIONS.zones).get(),
    db.collection(COLLECTIONS.incidents).get(),
    db.collection(COLLECTIONS.sustainability).doc(SUSTAINABILITY_DOC_ID).get(),
  ]);
  if (zoneDocs.empty || !metricsDoc.exists) {
    throw new AppError(
      503,
      'INCOMPLETE_SNAPSHOT',
      'Zone or sustainability measurements are unavailable.',
    );
  }
  const raw = zoneDocs.docs.map((doc) => ({ ...doc.data() }) as ZoneRecord);
  const incidents = incidentDocs.docs
    .map((doc) => doc.data() as Incident)
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  const sustainability = { ...metricsDoc.data() } as SustainabilityMetrics;
  const now = Date.now();
  const minute = Math.floor(now / TELEMETRY_TICK_MS);
  const simulate = env.TELEMETRY_SIM_ENABLED && !env.STAFF_TOKEN;
  if (simulate) projectDemo(raw, sustainability, minute);
  const zones = raw.map(toZoneOccupancy).sort((a, b) => b.densityPct - a.densityPct);
  const observedAt = simulate ? new Date(minute * TELEMETRY_TICK_MS).toISOString() : null;
  const revision = createHash('sha256')
    .update(JSON.stringify({ zones, incidents, sustainability }))
    .digest('hex');
  return {
    zones,
    incidents,
    sustainability,
    revision,
    observedAt,
    generatedAt: new Date(now).toISOString(),
    demo: !env.STAFF_TOKEN,
  };
}
