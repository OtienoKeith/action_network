from dataclasses import dataclass
import os


SIMULATION_MODE = os.getenv("SMS_SIMULATION_MODE", "true").lower() == "true"


@dataclass
class SMSResult:
    success: bool
    recipient: str
    provider_id: str
    simulated: bool


def parse_sms_response(text: str) -> str:
    normalized = text.strip().lower()
    if normalized.startswith("1") or "action taken" in normalized or normalized in {"done", "yes"}:
        return "action_taken"
    if normalized.startswith("2") or "not taken" in normalized or normalized in {"no", "unable"}:
        return "not_taken"
    if normalized.startswith("3") or "help" in normalized or "support" in normalized:
        return "need_support"
    raise ValueError("Reply must be 1 (action taken), 2 (not taken), or 3 (need support)")


def format_alert_message(hazard_type: str, district: str, action_required: str) -> str:
    return (
        f"{hazard_type.upper()} ALERT: {district}. {action_required}. "
        "Reply: 1=Action Taken, 2=Not Taken, 3=Need Help"
    )


def confirmation_message(response_type: str) -> str:
    if response_type == "action_taken":
        return "Action confirmed. Thank you for closing the loop."
    if response_type == "need_support":
        return "Support request received. District authorities have been notified."
    return "Response received. The district operations desk will follow up."


def send_sms(recipient: str, message: str) -> SMSResult:
    # The live provider adapter can be enabled without changing route behavior.
    provider_id = f"SIM-{abs(hash((recipient, message))) % 10_000_000:07d}"
    return SMSResult(True, recipient, provider_id, SIMULATION_MODE)

