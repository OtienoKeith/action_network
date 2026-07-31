from typing import Any


LIVELIHOOD_RISK = {
    "pastoral": 1.0,
    "agropastoral": 0.78,
    "agricultural": 0.62,
    "urban": 0.42,
}


def severity_from_score(score: float) -> str:
    if score >= 80:
        return "severe"
    if score >= 60:
        return "high"
    if score >= 35:
        return "medium"
    return "low"


def predict_impact(hazard_data: dict[str, Any], district_data: dict[str, Any]) -> dict[str, Any]:
    """Return an explainable 0-100 impact score for the hackathon prototype."""
    magnitude = min(max(float(hazard_data.get("hazard_magnitude", 0)), 0), 10) / 10
    trend = min(abs(float(hazard_data.get("rate_of_change", 0))), 10) / 10
    population = min(max(float(district_data.get("population", 0)), 0), 1_000_000) / 1_000_000
    ipc = (min(max(int(hazard_data.get("prior_food_security", 1)), 1), 5) - 1) / 4
    livelihood = LIVELIHOOD_RISK.get(str(district_data.get("livelihood_zone", "")).lower(), 0.55)

    score = round(
        100 * (magnitude * 0.42 + trend * 0.16 + population * 0.14 + ipc * 0.18 + livelihood * 0.10),
        1,
    )
    return {
        "impact_score": score,
        "severity": severity_from_score(score),
        "confidence": round(0.74 + min(score, 100) / 500, 2),
        "model_version": "explainable-baseline-1.0",
        "drivers": {
            "hazard_magnitude": round(magnitude * 42, 1),
            "rate_of_change": round(trend * 16, 1),
            "exposure": round(population * 14, 1),
            "food_security": round(ipc * 18, 1),
            "livelihood_sensitivity": round(livelihood * 10, 1),
        },
    }


def register_feedback_outcome(response_type: str) -> dict[str, Any]:
    reward = {"action_taken": 1.0, "not_taken": -0.25, "need_support": 0.35}.get(response_type, 0.0)
    return {"stored": True, "reward": reward, "next_retraining_batch": 250}

