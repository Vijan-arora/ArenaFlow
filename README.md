# ArenaFlow

ArenaFlow is an independent stadium demo built with React, TypeScript and Express. It pairs a multilingual fan assistant with an operations dashboard driven by simulated crowd data.

[Open the hosted demo](https://arenaflow-1.onrender.com/) · [Architecture](docs/ARCHITECTURE.md) · [Design decisions](docs/decisions.md) · [Contributing](CONTRIBUTING.md)

Try asking which gate serves section 150. The example plan points to Gate 4. Then open Operations to see which of eight zones are busiest and compare a briefing with its source snapshot.

| Fan Assistant · offline lookup                                                                  | Operations · example dashboard                                                                  |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![Fan Assistant finding Gate 4 for section 150 from the local guide](docs/images/assistant.jpg) | ![Eight simulated zones, incident list and sustainability measures](docs/images/operations.jpg) |

The screenshots show a local build. Hosted features depend on the deployed revision and provider configuration. This project has no official affiliation with FIFA or the stadium. Check real directions, accessibility provisions and emergency procedures with venue staff.

## Run locally

Use Node 22.24.0 and npm 10.9.11 for the reference environment. The minimum Node version is 22.22.1. From the repository root, run the following commands in the first terminal.

```sh
npm ci
cp .env.example .env
npm run dev:server
```

In a second terminal, run `npm run dev:client` and open [localhost:5173](http://localhost:5173). Vite forwards API requests to port 8080.

To try the production build, stop both development servers first. Then run the following commands and open [localhost:8080](http://localhost:8080).

```sh
npm run build
node --env-file-if-exists=.env server/dist/index.js
```

## Choose a data source

- **Local demo** uses in-memory sample records. The example environment enables simulated changes. Set `TELEMETRY_SIM_ENABLED=false` for repeatable snapshots.
- **AI answers** require a server-side `GEMINI_API_KEY` and access to the configured `GEMINI_MODEL`. With no key, the AI endpoints return 503 and the UI provides a labeled local guide or a snapshot summary. Gemini can answer in English, Spanish, French, Portuguese and Arabic. The local guide recognizes common questions in these languages and retains English venue descriptions.
- **Persistent demo** requires `USE_FAKE_FIRESTORE=false` and Google Application Default Credentials. Only use the dedicated `demo_*` collections for public data.
- **Staff mode** requires `STAFF_TOKEN` with at least 32 characters, HTTPS and Firestore credentials. This switches both operations endpoints to protected, read-only data. Leave the variable unset for the public demo. Read the [staff data precautions](SECURITY.md) first.

For offline use, load the production build online over HTTPS or localhost and allow the service worker to install. The bundled guide works without saved records. Operations can display a previously fetched public snapshot for up to 24 hours after retrieval. A first visit with no connection or blocked browser storage limits offline capabilities.

## HTTP API

| Method | Path                                    | Result                                                                                                          |
| ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                           | Process status and server package version                                                                       |
| GET    | `/api/stadium/venue`                    | Sample venue profile with gates, facilities and transport                                                       |
| GET    | `/api/stadium/facilities?category=food` | Facilities, optionally filtered by category                                                                     |
| POST   | `/api/assistant/ask`                    | Send `{"question":"Which gate for section 150?","language":"en"}` to receive an answer, language and cache flag |
| GET    | `/api/operations/snapshot`              | Zones, incidents, sustainability, revision, retrieval and observation times                                     |
| POST   | `/api/operations/briefing`              | Briefing, source revision, snapshot time and generation time                                                    |

Operations requests in staff mode require an Authorization header with a Bearer token. The two AI routes share a limit of 15 requests per IP per minute, including cache hits. General API traffic is limited to 300 requests per IP in 15 minutes per process. Health checks are exempt.

## Verify changes

After `npm ci`, install Chromium with `npx playwright install chromium`. Leave port 8080 free and run `bash scripts/preflight.sh` for the local checks. To run just the browser tests, run `npm run build` followed by `npm run test:e2e`. Local tests isolate provider calls. See the [workflow](.github/workflows/ci.yml) for automated checks.

The deployed smoke test sends real AI requests and can incur charges. Run it manually against an authorized public demo after deployment. It checks the section 150 and step-free directions plus all four briefing headings. An unavailable provider fails the test even if the fallback works.

```sh
E2E_BASE_URL=https://arenaflow-1.onrender.com npm run test:e2e:live
```

[Local Lighthouse measurements](docs/lighthouse-results.md) and [request timings](docs/load-test-results.md) are manual experiments. For security concerns see [SECURITY.md](SECURITY.md). Code is available under the [MIT license](LICENSE).
