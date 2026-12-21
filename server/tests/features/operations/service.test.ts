import { beforeEach, describe, expect, it } from 'vitest';
import { vi } from 'vitest';

import { FakeFirestore } from '../../helpers/fake-firestore.js';

const fakeDb = new FakeFirestore();

vi.mock('../../../src/lib/firestore.js', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../../src/lib/firestore.js')>();
  return { ...original, getFirestore: () => fakeDb.asFirestore() };
});

const { projectDemo, ensureSeeded, getSnapshot } =
  await import('../../../src/features/operations/service.js');

describe('ensureSeeded / getSnapshot / projectDemo', () => {
  beforeEach(() => {
    fakeDb.reset();
  });

  it('seeds baseline data in isolated collections', async () => {
    await ensureSeeded();
    expect(fakeDb.read('demo_zones', 'north-stand')).toBeDefined();
    expect(fakeDb.read('demo_incidents', 'inc-001')).toBeDefined();
    expect(fakeDb.read('demo_sustainability', 'current')).toBeDefined();
  });

  it('does not overwrite existing data on a second start', async () => {
    await ensureSeeded();
    await fakeDb.collection('demo_zones').doc('north-stand').set({
      id: 'north-stand',
      name: 'North Stand',
      capacity: 18_000,
      occupancy: 17_000,
    });
    await ensureSeeded();
    expect(fakeDb.read('demo_zones', 'north-stand')?.['occupancy']).toBe(17_000);
  });

  it('returns zones sorted by density with incidents and sustainability', async () => {
    await ensureSeeded();
    const snapshot = await getSnapshot();
    expect(snapshot.zones.length).toBeGreaterThan(0);
    const densities = snapshot.zones.map((zone) => zone.densityPct);
    expect(densities).toEqual([...densities].sort((a, b) => b - a));
    expect(snapshot.sustainability.wasteDivertedPct).toBeGreaterThan(0);
    expect(snapshot.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('projectDemo keeps every zone inside simulated density bounds', async () => {
    await ensureSeeded();
    const snapshot = await getSnapshot();
    projectDemo(snapshot.zones, snapshot.sustainability, 42);
    for (const zone of snapshot.zones) {
      expect(zone.densityPct).toBeGreaterThanOrEqual(15);
      expect(zone.densityPct).toBeLessThanOrEqual(98);
    }
  });
});

it('rejects missing readings and repairs partial demo seeds', async () => {
  fakeDb.reset();
  await fakeDb
    .collection('demo_zones')
    .doc('north-stand')
    .set({ id: 'north-stand', name: 'North Stand', capacity: 100, occupancy: 30 });
  await expect(getSnapshot()).rejects.toMatchObject({ statusCode: 503 });
  await ensureSeeded();
  expect((await getSnapshot()).zones).toHaveLength(8);
});
it('uses the same simulation within a minute and never seeds staff data', async () => {
  const { env } = await import('../../../src/config/env.js');
  const prev = env.TELEMETRY_SIM_ENABLED;
  try {
    fakeDb.reset();
    env.STAFF_TOKEN = 'x'.repeat(32);
    await ensureSeeded();
    expect(fakeDb.read('demo_zones', 'north-stand')).toBeUndefined();
    delete env.STAFF_TOKEN;
    env.TELEMETRY_SIM_ENABLED = true;
    await ensureSeeded();
    vi.useFakeTimers();
    const first = await getSnapshot();
    expect(first.observedAt).toBeTruthy();
    expect((await getSnapshot()).revision).toBe(first.revision);
    vi.advanceTimersByTime(60000);
    expect((await getSnapshot()).revision).not.toBe(first.revision);
  } finally {
    vi.useRealTimers();
    delete env.STAFF_TOKEN;
    env.TELEMETRY_SIM_ENABLED = prev;
  }
});
