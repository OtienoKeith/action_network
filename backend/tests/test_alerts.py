def test_dashboard_and_alert_flow(client, auth_headers):
    stats = client.get("/api/dashboard/stats", headers=auth_headers)
    assert stats.status_code == 200
    assert stats.json()["active_alerts"] == 4

    created = client.post(
        "/api/alerts/trigger",
        headers=auth_headers,
        json={
            "district_id": 2,
            "hazard_type": "drought",
            "hazard_magnitude": 8.1,
            "rate_of_change": -2.4,
            "prior_food_security": 3,
            "action_required": "Activate emergency water-point management",
            "trigger_source": "simulation",
        },
    )
    assert created.status_code == 201
    assert created.json()["district"]["name"] == "Marsabit"

    alert_id = created.json()["id"]
    sent = client.post(f"/api/alerts/{alert_id}/send", headers=auth_headers)
    assert sent.status_code == 200
    assert sent.json()["simulated"] is True

    feedback = client.post(
        "/api/feedback/sms",
        json={"from": "+254711000102", "text": "1 Action taken", "alert_id": alert_id},
    )
    assert feedback.status_code == 201
    assert feedback.json()["response_type"] == "action_taken"


def test_invalid_sms_reply_is_rejected(client):
    response = client.post("/api/feedback/sms", json={"from": "+254700000000", "text": "maybe"})
    assert response.status_code == 422


def test_operations_require_authentication(client):
    assert client.get("/api/dashboard/stats").status_code == 401
    assert client.post(
        "/api/alerts/trigger",
        json={
            "district_id": 1,
            "hazard_type": "flood",
            "hazard_magnitude": 7,
            "rate_of_change": 1,
            "prior_food_security": 2,
            "action_required": "Move exposed households to high ground",
        },
    ).status_code == 401
