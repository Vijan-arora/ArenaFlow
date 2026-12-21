import { beforeEach, describe, it, expect, vi } from 'vitest';
import {
  getVenueData,
  saveVenueData,
  getOfflineAssistantResponse as answer,
  saveOpsSnapshot,
  getOpsSnapshot,
} from '../../src/lib/offline-store.js';
import { QUICK_ACTIONS } from '../../src/features/assistant/assistant-content.js';
import type { OpsSnapshot } from '../../src/lib/api-types.js';

beforeEach(() => {
  localStorage.clear();
});

const snapshot: OpsSnapshot = {
  demo: true,
  revision: '1',
  observedAt: null,
  generatedAt: new Date().toISOString(),
  zones: [{ id: 'a', name: 'A', capacity: 100, occupancy: 65, densityPct: 65, status: 'busy' }],
  incidents: [],
  sustainability: { waterRefillCount: 1, co2SavedKg: 0, energyKwh: 0, wasteDivertedPct: 50 },
};

describe('offline data', () => {
  it('uses saved locations and rejects incompatible records', () => {
    const venue = structuredClone(getVenueData());
    venue.facilities.find((f) => f.id === 'prayer-room')!.location = 'Test location';
    saveVenueData(venue);
    expect(answer('prayer room', 'en')).toContain('Test location');
    localStorage.setItem('arenaflow_venue_data_v2', '{}');
    expect(answer('prayer', 'en')).toContain('East Stand');
    saveOpsSnapshot(snapshot);
    expect(getOpsSnapshot()).toEqual(snapshot);
    saveOpsSnapshot({ ...snapshot, demo: false });
    expect(getOpsSnapshot()).toBeNull();
    for (const data of [
      '{}',
      '{',
      JSON.stringify({ ...snapshot, generatedAt: '2020-01-01T00:00:00Z' }),
    ]) {
      localStorage.setItem('arenaflow_ops_snapshot', data);
      expect(getOpsSnapshot()).toBeNull();
    }
  });
  it('can run without storage access', () => {
    const venue = getVenueData();
    const storage = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('Blocked');
    });
    try {
      saveVenueData(venue);
      saveOpsSnapshot(snapshot);
      expect(getVenueData()).toEqual(venue);
      expect(getOpsSnapshot()).toBeNull();
    } finally {
      storage.mockRestore();
    }
  });
  it('answers all shortcuts and avoids matching eat in seating', () => {
    const expected = ['Gate 4', 'Gate 6', 'section 205', 'Tren Ligero', 'next to each food court'];
    QUICK_ACTIONS.forEach((q, i) => {
      expect(answer(q, 'en')).toContain(expected[i]!);
    });
    expect(answer('accessible seating', 'en')).not.toContain('Food Court');
    expect(answer('first aid', 'en')).toContain('Gate 3');
    expect(answer('sensory room', 'en')).toContain('230');
    expect(answer('gate', 'en')).toContain('Gate 6');
    expect(answer('wheelchair section 220', 'en')).toContain('Guest Services');
    expect(answer('section 999', 'en')).toContain('Guest Services');
    expect(answer('unknown', 'en')).toContain('Guest Services');
  });
  it('matches questions in each language', () => {
    expect(answer('¿Qué puerta para la sección 150?', 'es')).toContain('Puerta 4');
    expect(answer('Où est la salle de prière ?', 'fr')).toContain('205');
    expect(answer('Onde fica o metrô?', 'pt')).toContain('Tren Ligero');
    expect(answer('أي بوابة للقسم ١٥٠؟', 'ar')).toContain('بوابة 4');
    expect(answer('أين الماء؟', 'ar')).toContain('Refill');
    const venue = structuredClone(getVenueData());
    venue.facilities = venue.facilities.filter((f) => f.id !== 'sensory-room');
    saveVenueData(venue);
    expect(answer('sensory room', 'en')).toContain('Guest Services');
  });
});
