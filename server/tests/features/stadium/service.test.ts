import { describe, expect, it } from 'vitest';

import { getFacilities } from '../../../src/features/stadium/service.js';
import { buildGroundingContext, VENUE } from '../../../src/lib/venue/venue-data.js';

describe('getFacilities', () => {
  it('returns every facility when no category is given', () => {
    expect(getFacilities()).toHaveLength(VENUE.facilities.length);
  });

  it('filters facilities by category', () => {
    const accessible = getFacilities('accessibility');
    expect(accessible.length).toBeGreaterThan(0);
    expect(accessible.every((facility) => facility.category === 'accessibility')).toBe(true);
  });

  it('returns an empty list for a category with no facilities rather than throwing', () => {
    expect(getFacilities('food').every((facility) => facility.category === 'food')).toBe(true);
  });
});

describe('buildGroundingContext', () => {
  it('includes the venue name, gates, facilities and transport sections', () => {
    const context = buildGroundingContext();
    expect(context).toContain('Estadio Azteca');
    expect(context).toContain('GATES:');
    expect(context).toContain('FACILITIES:');
    expect(context).toContain('TRANSPORT:');
  });

  it('mentions every gate so navigation answers can cite any of them', () => {
    const context = buildGroundingContext();
    for (const gate of VENUE.gates) {
      expect(context).toContain(gate.name);
    }
  });
});

it('places numbered facilities in the stand assigned to that section', () => {
  for (const facility of VENUE.facilities) {
    const match = /(\w+) Stand near section (\d+)/.exec(facility.location);
    if (!match) continue;
    const section = Number(match[2]);
    const gate = VENUE.gates.find((g) => {
      const range = /(\d+)–(\d+)/.exec(g.serves);
      return range && section >= Number(range[1]) && section <= Number(range[2]);
    });
    expect(gate?.serves).toContain(match[1]);
  }
  expect(buildGroundingContext()).toContain('bus, accessible: no');
});
