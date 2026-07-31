# Impact Scoring Model Card

## Purpose

The prototype ranks district-level humanitarian impact from hazard magnitude, recent change,
population exposure, livelihood sensitivity, and prior food-security conditions. It supports
triage; it does not replace official ICPAC forecasts, national disaster-management decisions,
or community consultation.

## Training Data

The bundled training script uses synthetic data generated from documented risk assumptions.
No claim of field-validated predictive accuracy is made. Before operational use, the model
must be retrained with historical hazard, exposure, loss, action, and verification outcomes
from participating member states.

## Runtime Baseline

The API uses a deterministic, explainable weighted score so the demo remains lightweight and
auditable. The training pipeline demonstrates how an empirical classifier can replace it after
validation.

## Limitations

- Population density is an imperfect proxy for exposure.
- Livelihood categories simplify diverse local conditions.
- SMS feedback may be delayed, incomplete, or affected by network coverage.
- Scores must be reviewed for geographic and demographic bias.
- Severe scores require human authorization before public dissemination.

