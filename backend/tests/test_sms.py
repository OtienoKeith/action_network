import pytest

from app.services.sms_service import format_alert_message, parse_sms_response


@pytest.mark.parametrize(
    ("text", "expected"),
    [("1", "action_taken"), ("2 Not yet", "not_taken"), ("3 need help", "need_support"), ("done", "action_taken")],
)
def test_parse_sms_response(text, expected):
    assert parse_sms_response(text) == expected


def test_alert_message_includes_reply_codes():
    message = format_alert_message("flood", "Garissa", "Move to high ground")
    assert "FLOOD ALERT" in message
    assert "1=Action Taken" in message

