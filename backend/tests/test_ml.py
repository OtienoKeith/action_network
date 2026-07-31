from app.services.ml_service import predict_impact, severity_from_score


def test_impact_prediction_is_bounded_and_explainable():
    prediction = predict_impact(
        {"hazard_magnitude": 9, "rate_of_change": 4, "prior_food_security": 4},
        {"population": 800_000, "livelihood_zone": "pastoral"},
    )
    assert 0 <= prediction["impact_score"] <= 100
    assert prediction["severity"] in {"low", "medium", "high", "severe"}
    assert len(prediction["drivers"]) == 5


def test_severity_thresholds():
    assert severity_from_score(20) == "low"
    assert severity_from_score(50) == "medium"
    assert severity_from_score(70) == "high"
    assert severity_from_score(90) == "severe"

