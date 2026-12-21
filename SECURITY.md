# Security policy

## Reporting a problem

Please use GitHub's **Report a vulnerability** option in the [Security tab](https://github.com/Vijan-arora/ArenaFlow/security) if it is available. Otherwise, use a private contact listed on the [maintainer profile](https://github.com/Vijan-arora). If neither is available, open a public issue asking for a private reporting channel without disclosing sensitive details.

Include the affected revision and the behavior you expected. Redact tokens, personal details and operational records. Avoid publishing credentials or private logs.

## Staff data precautions

The default site is a public simulation. Never put private records in demo collections. Keep keys outside source control and client bundles. Use separate cloud projects and read-only Firestore credentials for staff deployments. Set a strong, randomly generated STAFF_TOKEN in the hosting secret manager and serve the app over HTTPS.

Staff access uses a shared bearer token. Rotate it when access changes. The browser keeps it in page memory and the server does not persist staff snapshots in browser storage. A shared token does not provide individual account controls or an audit trail. Use an identity provider with appropriate authorization before handling sensitive operations.

Generating a briefing sends zone details, incident summaries and sustainability figures to Gemini when enabled. Use only data approved for that service. Leave GEMINI_API_KEY unset when external processing is prohibited. Treat generated advice and sample routes as unverified.
