# Local API measurements

On 21 December 2026, a Linux x64 container with Node 24.24.0 on an AMD EPYC 9V74 host ran the [loopback test](../tests/load/local.js) against the compiled [1d43ef2 server](https://github.com/Vijan-arora/ArenaFlow/tree/1d43ef2302286ea5f75eaaa8366fd93dca1938b8). The [individual samples](load-samples.json) include the local commit and the matching GitHub source tree. The harness ran from the working copy before the separate test commit.

| Endpoint                                  | HTTP 200 | 95th percentile |
| ----------------------------------------- | -------: | --------------: |
| GET /api/stadium/facilities?category=food |  100/100 |        59.21 ms |
| GET /api/operations/snapshot              |  100/100 |        31.15 ms |

Run `npm ci`, `npm run build` and `node tests/load/local.js` from the project root. The harness starts a fresh server with in-memory data, simulation disabled and no provider key. For each endpoint it measures five successive batches of 20 concurrent requests from one loopback IP, including the first request. It sorts the durations and takes the 95th of 100 samples. The run uses 200 of the 300 general requests allowed per IP per 15 minutes.

These timings describe a local process with no external database or AI calls. They cannot predict deployment capacity.

## Optional provider experiment

The [k6 script](../tests/load/matchday-load.js) targets a local server on port 8080 with a real provider key. This optional experiment can incur charges. It was not run for the table above.

Start a fresh demo process, avoid other AI requests and run the following command with k6 installed.

```sh
k6 run --out json=/tmp/arena-k6.json tests/load/matchday-load.js
```

One virtual user repeats three questions over 12 iterations. Successful assistant timings carry a cache hit or miss tag in the JSON output. The 15-per-minute AI limit applies before cache lookup. Wait for the window to reset between runs.
