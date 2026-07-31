# Devpost Submission Copy

## Project Overview (under 250 words)

In the IGAD region, early-warning systems often stop at broadcasting a message. A warning can
be technically delivered while households still do not know what to do, cannot act, or need
support that no system records. Action Network closes that accountability gap.

Action Network is a two-way last-mile early-action and verification network for disaster
management officers, district focal points, and humanitarian coordination teams. It combines
hazard signals, population exposure, livelihood sensitivity, and food-security context into an
explainable impact score. Officers can trigger a targeted alert, send a low-bandwidth SMS action
request, and receive a simple reply: 1 for action taken, 2 for not taken, or 3 for support needed.

The operations dashboard shows where risk is rising, who was reached, which actions were
confirmed, and where support must be escalated. A field view mirrors the experience of a focal
point on a basic phone. Every reply becomes an auditable outcome that improves future targeting.

The prototype is designed for the realities of the IGAD region: intermittent connectivity,
multi-country coordination, low-cost open tools, and decisions that must be explainable to both
technical teams and communities.

Live prototype: https://igad-action-network.onrender.com
Repository: https://github.com/OtienoKeith/action_network

## Solution Details (under 250 words)

The system has four connected layers:

1. Sense: district forecast inputs are combined with population, livelihood-zone, and prior
   food-security features.
2. Decide: an explainable impact model produces a 0–100 score, severity band, confidence, and
   weighted risk drivers. The training pipeline uses synthetic data now and is ready for field
   outcome retraining.
3. Act: officers trigger and send a targeted alert through an Africa's Talking-compatible SMS
   adapter. The deployed prototype runs in simulation mode so no real recipient is contacted.
4. Verify: replies are parsed from basic SMS codes, stored against the alert and district, shown
   live on the dashboard, and escalated automatically when support is requested.

The frontend is React and TypeScript with Leaflet, Recharts, responsive field workflows, JWT
login, and WebSocket refresh events. The backend is FastAPI with SQLAlchemy, PostgreSQL on Neon,
input validation, signed tokens, role-aware administration, seeded demo data, and automated
tests. Render hosts the web and API services.

The innovation is not another hazard map. It is the operational feedback loop between warning,
action, verification, escalation, and learning. Judges can trigger an alert, send it, reply from
the focal-point view, and immediately see the outcome change the regional picture.

## Judge-Facing Proof Points

- Technical depth: deployed full-stack system, PostgreSQL persistence, signed JWTs, WebSockets,
  map data, API documentation, and automated tests.
- AI creativity: explainable risk scoring, confidence, feature drivers, and a retraining path
  grounded in verified community outcomes.
- Impact: action confirmation and support escalation are measured separately from message reach.
- Presentation: one continuous trigger → send → reply → verify story in under five minutes.

## Demo Credentials

- Email: `admin@example.com`
- Password: `admin123`

Use simulation mode during judging. Do not enable real SMS credentials for the demo.
