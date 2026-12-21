import { quickQuestions } from './quick-questions.js';
import { snapshotSchema, venueSchema } from './schemas.js';
import type { OpsSnapshot, SupportedLanguage, VenueProfile } from './api-types.js';

export type { VenueProfile } from './api-types.js';

const FALLBACK_VENUE: VenueProfile = {
  name: 'Estadio Azteca',
  city: 'Mexico City',
  tournament: 'FIFA World Cup 2026',
  capacity: 83264,
  gates: [
    {
      id: 'gate-1',
      name: 'Gate 1 — North',
      serves: 'North Stand, sections 101–128',
      accessible: true,
    },
    {
      id: 'gate-2',
      name: 'Gate 2 — Northeast',
      serves: 'East Stand upper, sections 201–224',
      accessible: false,
    },
    {
      id: 'gate-3',
      name: 'Gate 3 — East',
      serves: 'East Stand lower, sections 129–148',
      accessible: true,
    },
    {
      id: 'gate-4',
      name: 'Gate 4 — South',
      serves: 'South Stand, sections 149–176',
      accessible: true,
    },
    {
      id: 'gate-5',
      name: 'Gate 5 — Southwest',
      serves: 'West Stand upper, sections 225–248',
      accessible: false,
    },
    {
      id: 'gate-6',
      name: 'Gate 6 — West (VIP & accessibility priority)',
      serves: 'West Stand lower, hospitality, accessible seating',
      accessible: true,
    },
  ],
  facilities: [
    {
      id: 'food-north',
      name: 'North Concourse Food Court',
      category: 'food',
      location: 'Level 1, behind sections 110–118',
      accessible: true,
      details: 'Tacos, tortas, vegetarian and halal options; card and cash.',
    },
    {
      id: 'food-south',
      name: 'South Concourse Food Court',
      category: 'food',
      location: 'Level 1, behind sections 156–164',
      accessible: true,
      details: 'Local street-food stalls and family combos.',
    },
    {
      id: 'water-refill',
      name: 'Free Water Refill Stations',
      category: 'sustainability',
      location: 'Every concourse, next to each food court',
      accessible: true,
      details: 'Bring a reusable bottle — refills are free and cut single-use plastic.',
    },
    {
      id: 'recycling-points',
      name: 'Recycling & Compost Points',
      category: 'sustainability',
      location: 'All concourse exits',
      accessible: true,
      details: 'Three-stream bins: recycling, compost, landfill.',
    },
    {
      id: 'first-aid-east',
      name: 'First Aid — East',
      category: 'medical',
      location: 'Level 1, next to Gate 3',
      accessible: true,
      details: 'Staffed by paramedics for the full event window.',
    },
    {
      id: 'first-aid-west',
      name: 'First Aid — West',
      category: 'medical',
      location: 'Level 1, next to Gate 6',
      accessible: true,
      details: 'Includes a quiet recovery room.',
    },
    {
      id: 'accessible-seating',
      name: 'Accessible Seating Platforms',
      category: 'accessibility',
      location: 'West Stand lower, via Gate 6',
      accessible: true,
      details: 'Wheelchair platforms with companion seats; book through Guest Services.',
    },
    {
      id: 'elevators-west',
      name: 'Elevators & Step-Free Route',
      category: 'accessibility',
      location: 'Gates 1, 3, 4 and 6',
      accessible: true,
      details: 'Step-free route runs the full concourse loop; elevators at each corner.',
    },
    {
      id: 'sensory-room',
      name: 'Sensory Room',
      category: 'accessibility',
      location: 'Level 2, West Stand near section 230',
      accessible: true,
      details: 'Low-stimulation space with trained staff; ear defenders available.',
    },
    {
      id: 'prayer-room',
      name: 'Multi-Faith Prayer Room',
      category: 'prayer',
      location: 'Level 2, East Stand near section 205',
      accessible: true,
      details:
        'Open from gates-open to one hour after the final whistle; ablution facilities adjacent.',
    },
    {
      id: 'family-room',
      name: 'Family & Baby Care Room',
      category: 'family',
      location: 'Level 1, South Stand near section 160',
      accessible: true,
      details: 'Nursing space, changing tables, bottle warming.',
    },
    {
      id: 'guest-services',
      name: 'Guest Services Desks',
      category: 'services',
      location: 'Inside Gates 1, 4 and 6',
      accessible: true,
      details: 'Lost & found, accessibility bookings, volunteer support, lost-child point.',
    },
  ],
  transit: [
    {
      id: 'metro',
      mode: 'metro',
      name: 'Tren Ligero — Estadio Azteca station',
      guidance:
        'Light rail from Tasqueña metro; trains every 5 minutes until 2 hours after the match. Step-free access at the stadium station.',
      accessible: true,
    },
    {
      id: 'shuttle',
      mode: 'shuttle',
      name: 'FIFA Fan Shuttle',
      guidance:
        'Free shuttles loop between the stadium, Zócalo fan festival and major hotel zones; board at the South Plaza.',
      accessible: true,
    },
    {
      id: 'bus',
      mode: 'bus',
      name: 'City bus corridors',
      guidance:
        'Routes on Calzada de Tlalpan stop 400 m from the North gates; expect diversions for 90 minutes post-match.',
      accessible: false,
    },
    {
      id: 'parking',
      mode: 'parking',
      name: 'Official parking (pre-booked only)',
      guidance:
        'Lots E and S require a pre-booked permit; accessible bays are beside Gate 6 with a drop-off lane.',
      accessible: true,
    },
    {
      id: 'rideshare',
      mode: 'rideshare',
      name: 'Rideshare pick-up zone',
      guidance:
        'Designated pick-up on Avenida del Imán, a signposted 10-minute walk from the West gates.',
      accessible: true,
    },
  ],
};

const STORAGE_KEYS = {
  venue: 'arenaflow_venue_data_v2',
  snapshot: 'arenaflow_ops_snapshot',
};

export function saveVenueData(venue: VenueProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.venue, JSON.stringify(venue));
  } catch {
    /* The bundled profile is always available. */
  }
}

export function getVenueData(): VenueProfile {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.venue);
    if (stored) return venueSchema.safeParse(JSON.parse(stored)).data ?? FALLBACK_VENUE;
  } catch {
    /* Storage may be unavailable. */
  }
  return FALLBACK_VENUE;
}

export function saveOpsSnapshot(snapshot: OpsSnapshot): void {
  try {
    if (snapshot.demo) localStorage.setItem(STORAGE_KEYS.snapshot, JSON.stringify(snapshot));
    else localStorage.removeItem(STORAGE_KEYS.snapshot);
  } catch {
    /* Continue without persistence. */
  }
}

export function getOpsSnapshot(): OpsSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.snapshot);
    if (!raw) return null;
    const data = snapshotSchema.safeParse(JSON.parse(raw)).data;
    if (data?.demo) {
      const age = Date.now() - Date.parse(data.generatedAt);
      if (age >= 0 && age < 86400000) return data;
    }
    localStorage.removeItem(STORAGE_KEYS.snapshot);
  } catch {
    /* Ignore malformed or unavailable storage. */
  }
  return null;
}

const labels = {
  en: ['Local guide', 'Step-free gates', 'Gate', 'Guest Services', 'Section'],
  es: ['Guía local', 'Puertas accesibles', 'Puerta', 'Atención al visitante', 'Sección'],
  fr: ['Guide local', 'Portes accessibles', 'Porte', 'Services aux visiteurs', 'Section'],
  pt: ['Guia local', 'Portões acessíveis', 'Portão', 'Atendimento ao visitante', 'Seção'],
  ar: ['دليل محلي', 'بوابات بدون درجات', 'بوابة', 'خدمات الزوار', 'القسم'],
} as const;

const intents = [
  ['first-aid', /first aid|medical|primeros auxilios|secours|socorros|إسعاف/],
  ['sensory-room', /sensory|sensorial|sensorielle|حسية/],
  ['accessible-seating', /access|acces|step.free|wheelchair|mobility|fauteuil|cadeira|كرسي|إعاقة/],
  ['prayer-room', /prayer|pray|oración|prière|oração|صلاة/],
  ['water-refill', /water|refill|agua|água|eau|ماء/],
  ['food', /food|\beat\b|comida|refeição|nourriture|طعام/],
  ['family-room', /family|famille|familia|família|عائلة/],
  ['bus', /\bbus\b|autobús|ônibus|حافل/],
  ['shuttle', /shuttle|lanzadera|navette|نقل/],
  ['metro', /metro|métro|metrô|train|مترو|transit|transport/],
  ['parking', /parking|estacionamiento|estacionamento|موقف/],
  ['gate', /gate|entrance|puerta|porte|portão|بواب/],
] as const;

function resolveQuestion(question: string) {
  const quick = quickQuestions.get(question);
  const q = question.toLowerCase().replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632));
  const section =
    quick === 'section-150' ? '150' : /(?:section|sección|seção|قسم)\s*(\d+)/.exec(q)?.[1];
  const intent = quick ?? intents.find(([, pattern]) => pattern.test(q))?.[0];
  return { section, intent };
}

export function getOfflineAssistantResponse(question: string, language: SupportedLanguage): string {
  const venue = getVenueData();
  const [guide, stepFree, gateLabel, help, sectionLabel] = labels[language];
  const { section, intent } = resolveQuestion(question);
  const accessible = venue.gates
    .filter((g) => g.accessible)
    .map((g) => g.id.replace('gate-', ''))
    .join(', ');
  const missing = {
    en: 'No verified route in this sample. Check with',
    es: 'No hay una ruta verificada en este ejemplo. Consulta con',
    fr: 'Aucun itinéraire vérifié dans cet exemple. Contactez',
    pt: 'Nenhuma rota verificada neste exemplo. Consulte',
    ar: 'لا يوجد مسار مؤكد في هذا المثال. تواصل مع',
  };
  const fallback = guide + ' · ' + missing[language] + ' ' + help + '.';
  if (section) {
    const gate = venue.gates.find((g) => {
      const range = /(\d+)[–-](\d+)/.exec(g.serves);
      return range && Number(section) >= Number(range[1]) && Number(section) <= Number(range[2]);
    });
    if (!gate || (intent === 'accessible-seating' && !gate.accessible)) return fallback;
    return [
      guide,
      sectionLabel + ' ' + section,
      gateLabel + ' ' + gate.id.replace('gate-', ''),
      gate.serves,
    ].join(' · ');
  }
  if (!intent) return fallback;
  if (intent === 'gate')
    return (
      guide + ' · ' + stepFree + ' ' + accessible + '\n' + venue.gates.map((g) => g.name).join('\n')
    );
  const route = venue.transit.find((item) => item.mode === intent);
  if (route) return guide + ' · ' + route.name + '\n' + route.guidance;
  const results = venue.facilities.filter((f) => f.id.startsWith(intent));
  if (!results.length) return fallback;
  const prefix =
    intent === 'accessible-seating' ? guide + ' · ' + stepFree + ' ' + accessible : guide;
  return [prefix, ...results.map((f) => f.name + ' — ' + f.location + '. ' + f.details)].join('\n');
}
