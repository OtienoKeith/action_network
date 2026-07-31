# Technical Notes

## Architecture

The React client calls a FastAPI service under `/api`. FastAPI owns operational rules and
persists data with SQLAlchemy. SQLite is the development database; the models use portable
column types for PostgreSQL migration. A lightweight WebSocket broadcasts `new_alert`,
`alert_updated`, and `feedback_received` events.

## Alert Flow

1. An officer runs a forecast simulation or manual trigger.
2. The impact service scores hazard, trend, exposure, livelihood sensitivity, and IPC phase.
3. The API persists the alert and broadcasts it.
4. Sending the alert formats an SMS and calls the simulation adapter.
5. A focal point replies `1`, `2`, or `3`.
6. The feedback API parses, stores, and broadcasts the result. A `3` escalates the alert.
7. Dashboard queries recompute delivery and confirmation metrics from stored records.

## Key Endpoints

- `POST /api/auth/login`
- `GET /api/dashboard/stats`
- `GET /api/dashboard/alerts`
- `POST /api/alerts/trigger`
- `POST /api/alerts/{id}/send`
- `PUT /api/alerts/{id}/status`
- `POST /api/feedback/sms`
- `GET /api/feedback/stats`
- `GET /api/districts/geojson`
- `WS /ws`

Interactive OpenAPI documentation is generated at `/docs`.

## Security Posture

The prototype uses signed HMAC JWTs, PBKDF2 password hashes, Pydantic input validation,
SQLAlchemy parameterization, explicit CORS origins, redacted phone display, and simulation-first
external messaging. Production rollout should add secret management, provider webhook
signatures, tenant scoping, rate limiting, database migrations, token rotation, and audit
coverage for every mutation.

## Geospatial Data

The demo API returns GeoJSON point features with severity, impact, population, and verification
properties. A small sample boundary file is bundled. Production ingestion should validate
official administrative boundaries and cache derived overlays rather than processing rasters
inside request handlers.

