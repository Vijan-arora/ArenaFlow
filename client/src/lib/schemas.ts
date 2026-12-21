import { z } from 'zod';
// The browser enforces a CSP without dynamic code evaluation.
z.config({ jitless: true });

const text = z.string().trim().min(1);
const count = z.number().int().nonnegative();
const pct = z.number().min(0).max(100);
const date = z.iso.datetime({ offset: true });
const named = { id: text, name: text };
const accessible = { ...named, accessible: z.boolean() };
const language = z.enum(['en', 'es', 'fr', 'pt', 'ar']);
export const answerSchema = z.object({ answer: text, language, cached: z.boolean() });
export const briefingSchema = z.object({
  briefing: text,
  generatedAt: date,
  snapshotAt: date,
  revision: text,
});
export const venueSchema = z.object({
  name: text,
  city: text,
  tournament: text,
  capacity: count.positive(),
  gates: z.array(z.object({ ...accessible, serves: text })).min(1),
  facilities: z
    .array(z.object({ ...accessible, category: text, location: text, details: text }))
    .min(1),
  transit: z.array(z.object({ ...accessible, mode: text, guidance: text })).min(1),
});
export const snapshotSchema = z.object({
  demo: z.boolean(),
  observedAt: date.nullable(),
  generatedAt: date,
  revision: text,
  zones: z
    .array(
      z
        .object({
          ...named,
          capacity: count.positive(),
          occupancy: count,
          densityPct: pct,
          status: z.enum(['comfortable', 'busy', 'critical']),
        })
        .refine((zone) => zone.occupancy <= zone.capacity),
    )
    .min(1),
  incidents: z.array(
    z.object({
      id: text,
      zoneId: text,
      summary: text,
      reportedAt: date,
      status: z.enum(['open', 'resolved']),
      severity: z.enum(['low', 'medium', 'high']),
      category: z.enum(['crowd', 'medical', 'facility', 'security']),
    }),
  ),
  sustainability: z.object({
    wasteDivertedPct: pct,
    energyKwh: z.number().nonnegative(),
    waterRefillCount: count,
    co2SavedKg: z.number().nonnegative(),
  }),
});
export const venueResponseSchema = z.object({ venue: venueSchema });
