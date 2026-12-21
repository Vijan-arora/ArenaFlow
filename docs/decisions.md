# Design decisions and limitations

## One application origin

Serving the production bundle from Express keeps deep links and API paths on one origin. The production build must include client/dist and server/dist. Express trusts one reverse proxy. Revisit that setting when changing hosting topology.

## Demo and staff data

The public experience defaults to in-memory samples so a fresh installation works without cloud credentials. Optional persistent sample data uses separate Firestore collections. A staff token selects read-only operations with no demo writes. Staff access is a shared credential and needs stronger identity controls for sensitive deployments. See the [security policy](../SECURITY.md).

## Simulation and freshness

A deterministic projection avoids a scheduled writer in each replica. Only occupancy and refill counts vary in the simulation. Incidents and other sustainability values are examples. A new retrieval timestamp alone never means that a sensor supplied new data. The snapshot revision controls reuse of AI advice.

## Graceful degradation

A failed request does not establish that a device is offline. The dashboard keeps useful state and schedules a retry. The assistant can answer common venue questions from local records. The local summary only reports numbers available in the snapshot. Neither fallback calls Gemini.

## Cost and measurement

The server applies per-process rate limits before reading AI caches. Multiple replicas do not share their counters or cache. A deployment requiring a global spending limit needs a shared limiter or a provider budget. Browser tests exercise deterministic local responses. A separate manual smoke test verifies the provider through an explicit deployment URL.
