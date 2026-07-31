from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: str
    password: str = Field(min_length=6, max_length=128)


class UserOut(ORMModel):
    id: int
    username: str
    email: str
    role: str
    district_id: int | None
    phone: str | None
    is_active: bool


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class DistrictOut(ORMModel):
    id: int
    name: str
    region: str
    country: str
    population: int
    livelihood_zone: str
    latitude: float
    longitude: float
    focal_point_name: str
    focal_point_phone: str


class AlertOut(ORMModel):
    id: int
    district_id: int
    hazard_type: str
    impact_score: float
    severity: str
    action_required: str
    trigger_source: str
    triggered_at: datetime
    status: str
    sent_to_count: int
    district: DistrictOut


class TriggerAlertRequest(BaseModel):
    district_id: int
    hazard_type: Literal["flood", "drought", "storm"]
    hazard_magnitude: float = Field(ge=0, le=10)
    rate_of_change: float = Field(ge=-10, le=10)
    prior_food_security: int = Field(ge=1, le=5)
    action_required: str = Field(min_length=8, max_length=500)
    trigger_source: Literal["forecast", "manual", "simulation"] = "manual"


class StatusUpdate(BaseModel):
    status: Literal["active", "resolved", "escalated"]


class FeedbackOut(ORMModel):
    id: int
    alert_id: int
    district_id: int
    phone_number: str
    response_type: str
    message: str
    received_at: datetime
    processed: bool
    district: DistrictOut


class SMSWebhook(BaseModel):
    from_number: str = Field(alias="from")
    text: str = Field(min_length=1, max_length=500)
    date: str | None = None
    id: str | None = None
    alert_id: int | None = None

    model_config = ConfigDict(populate_by_name=True)


class TriggerRuleOut(ORMModel):
    id: int
    hazard_type: str
    threshold_value: float
    action: str
    severity: str
    is_active: bool


class TriggerRuleUpdate(BaseModel):
    threshold_value: float | None = None
    action: str | None = Field(default=None, min_length=8)
    severity: Literal["low", "medium", "high", "severe"] | None = None
    is_active: bool | None = None


class UserCreate(BaseModel):
    username: str = Field(min_length=2, max_length=80)
    email: str
    password: str = Field(min_length=8, max_length=128)
    role: Literal["admin", "district_officer", "focal_point"]
    district_id: int | None = None
    phone: str | None = None


class SettingsUpdate(BaseModel):
    simulation_mode: bool | None = None
    auto_trigger: bool | None = None
    default_language: str | None = None
    escalation_minutes: int | None = Field(default=None, ge=5, le=1440)

