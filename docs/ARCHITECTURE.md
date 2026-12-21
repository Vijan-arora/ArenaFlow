# ArenaFlow architecture

## Request flow

Express serves the React build and the JSON API from [app.ts](../server/src/app.ts). Development uses the Vite proxy. The [client API](../client/src/lib/api.ts) validates successful responses against [schemas](../client/src/lib/schemas.ts). Request errors return a safe message and an X-Request-Id header for log correlation.

### Fan Assistant

1. GET `/api/stadium/venue` exposes the [venue profile](../server/src/lib/venue/venue-data.ts). The client saves the validated example records when storage is available.
2. POST `/api/assistant/ask` validates a question of up to 500 characters and one of five language codes. The server caches answers by normalized question and language for five minutes per process.
3. On a cache miss, [Gemini](../server/src/lib/gemini.ts) receives venue context and the question. Provider errors and missing configuration leave the user a retry action with the original language.
4. The [local guide](../client/src/lib/offline-store.ts) uses stable shortcut IDs or keyword matching to select records. It checks section ranges and step-free flags in a valid saved profile or the bundled example. Unknown routes prompt the visitor to seek help.

### Operations

The [operations router](../server/src/features/operations/routes.ts) checks staff credentials when configured. The [service](../server/src/features/operations/service.ts) reads zones, incidents and sustainability in parallel. Missing zones or a missing metrics document produce a service error. The snapshot includes a content revision and separate retrieval and simulation timestamps. An unknown observation time is null.

The public demo populates missing sample documents on startup. Optional simulation computes changes from the minute and zone ID on each read. Staff deployments skip sample creation and simulation. The server reads the zones and incidents collections and the sustainability/current document in staff mode.

The [poller](../client/src/features/operations/useSnapshotPolling.ts) waits 30 seconds after a successful fetch. Temporary failures retry after 5 seconds with exponential backoff capped at 60 seconds. Manual refresh supersedes previous requests. Only demo records are eligible for browser persistence. A briefing cache entry lasts up to 60 seconds and only matches the same snapshot revision. Changed inputs invalidate the displayed advice.

### Browser caching

Vite builds the [service worker](../client/sw-template.js) with an asset list. Navigation tries the network before the cached shell. The worker skips API traffic. Local storage contains sample data only. A browser without storage can still use the bundled venue example. Staff access tokens and conversation state stay in memory.
