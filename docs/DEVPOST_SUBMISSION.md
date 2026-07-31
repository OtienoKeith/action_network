# Two-Way Last-Mile Action & Verification Network

## Inspiration

Early-warning systems often measure whether a message was sent, not whether communities received
it, understood it, or acted. The missing feedback loop limits accountability and learning.

## What It Does

The network combines district-level impact scoring, targeted SMS alerts, focal-point replies,
support escalation, and regional action monitoring. Officers see hazards and verified outcomes
in one operations console. Communities can respond with a single SMS code on basic phones.

## How We Built It

React, TypeScript, Tailwind CSS, Leaflet, Recharts, FastAPI, SQLAlchemy, SQLite, WebSockets, and a
scikit-learn training pipeline. Africa's Talking behavior is simulated by default for a safe,
zero-cost demo.

## Challenges

The key design challenge was representing hazard severity and action confirmation together
without conflating prediction with verified outcomes. The data model keeps alerts, delivery, and
feedback separate while linking them for operational metrics.

## Accomplishments

- End-to-end alert, delivery, reply, and escalation workflow.
- Explainable scoring with a documented path to empirical retraining.
- Responsive regional and focal-point interfaces.
- Free-tier and open-source deployment path.

## Next Steps

Pilot with district officers and focal points, validate language and action templates, connect
official ICPAC feeds, sign incoming provider webhooks, train on historical outcomes, and measure
lead time, delivery, comprehension, and verified action independently.

