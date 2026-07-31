from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UserRole(str, Enum):
    ADMIN = "admin"
    DISTRICT_OFFICER = "district_officer"
    FOCAL_POINT = "focal_point"


class HazardType(str, Enum):
    FLOOD = "flood"
    DROUGHT = "drought"
    STORM = "storm"


class Severity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    SEVERE = "severe"


class AlertStatus(str, Enum):
    ACTIVE = "active"
    RESOLVED = "resolved"
    ESCALATED = "escalated"


class ResponseType(str, Enum):
    ACTION_TAKEN = "action_taken"
    NOT_TAKEN = "not_taken"
    NEED_SUPPORT = "need_support"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(160), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(256))
    role: Mapped[str] = mapped_column(String(40), default=UserRole.FOCAL_POINT.value)
    district_id: Mapped[int | None] = mapped_column(ForeignKey("districts.id"), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class District(Base):
    __tablename__ = "districts"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, index=True)
    region: Mapped[str] = mapped_column(String(120))
    country: Mapped[str] = mapped_column(String(80), default="Kenya")
    population: Mapped[int] = mapped_column(Integer)
    livelihood_zone: Mapped[str] = mapped_column(String(40))
    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    focal_point_name: Mapped[str] = mapped_column(String(120))
    focal_point_phone: Mapped[str] = mapped_column(String(30))

    alerts: Mapped[list["Alert"]] = relationship(back_populates="district")
    feedback: Mapped[list["Feedback"]] = relationship(back_populates="district")


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(primary_key=True)
    district_id: Mapped[int] = mapped_column(ForeignKey("districts.id"), index=True)
    hazard_type: Mapped[str] = mapped_column(String(30), index=True)
    impact_score: Mapped[float] = mapped_column(Float)
    severity: Mapped[str] = mapped_column(String(20), index=True)
    action_required: Mapped[str] = mapped_column(Text)
    trigger_source: Mapped[str] = mapped_column(String(40), default="forecast")
    triggered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    status: Mapped[str] = mapped_column(String(20), default=AlertStatus.ACTIVE.value, index=True)
    sent_to_count: Mapped[int] = mapped_column(Integer, default=0)

    district: Mapped[District] = relationship(back_populates="alerts")
    feedback: Mapped[list["Feedback"]] = relationship(back_populates="alert")


class Feedback(Base):
    __tablename__ = "feedback"

    id: Mapped[int] = mapped_column(primary_key=True)
    alert_id: Mapped[int] = mapped_column(ForeignKey("alerts.id"), index=True)
    district_id: Mapped[int] = mapped_column(ForeignKey("districts.id"), index=True)
    phone_number: Mapped[str] = mapped_column(String(30))
    response_type: Mapped[str] = mapped_column(String(30), index=True)
    message: Mapped[str] = mapped_column(Text)
    received_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    processed: Mapped[bool] = mapped_column(Boolean, default=True)

    alert: Mapped[Alert] = relationship(back_populates="feedback")
    district: Mapped[District] = relationship(back_populates="feedback")


class TriggerRule(Base):
    __tablename__ = "trigger_rules"

    id: Mapped[int] = mapped_column(primary_key=True)
    hazard_type: Mapped[str] = mapped_column(String(30), unique=True)
    threshold_value: Mapped[float] = mapped_column(Float)
    action: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(20))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    actor: Mapped[str] = mapped_column(String(160))
    action: Mapped[str] = mapped_column(String(160))
    detail: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

