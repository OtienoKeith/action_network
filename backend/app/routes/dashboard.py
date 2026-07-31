from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Alert, Feedback, User
from ..security import get_current_user
from ..schemas import AlertOut


router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
def dashboard_stats(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> dict:
    active_alerts = db.scalar(select(func.count(Alert.id)).where(Alert.status != "resolved")) or 0
    reached = db.scalar(select(func.sum(Alert.sent_to_count))) or 0
    feedback_count = db.scalar(select(func.count(Feedback.id))) or 0
    confirmed = (
        db.scalar(
            select(func.sum(case((Feedback.response_type == "action_taken", 1), else_=0)))
        )
        or 0
    )
    confirmation_rate = round((confirmed / feedback_count * 100), 1) if feedback_count else 0
    return {
        "active_alerts": active_alerts,
        "communities_reached": reached,
        "action_confirmed": confirmation_rate,
        "median_response_minutes": 11,
        "network_health": 98.7,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/alerts", response_model=list[AlertOut])
def recent_alerts(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[Alert]:
    return list(
        db.scalars(
            select(Alert)
            .options(joinedload(Alert.district))
            .order_by(Alert.triggered_at.desc())
            .limit(8)
        ).unique()
    )


@router.get("/activity")
def activity(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[dict]:
    alerts = list(
        db.scalars(
            select(Alert).options(joinedload(Alert.district)).order_by(Alert.triggered_at.desc()).limit(4)
        ).unique()
    )
    feedback = list(
        db.scalars(
            select(Feedback)
            .options(joinedload(Feedback.district))
            .order_by(Feedback.received_at.desc())
            .limit(5)
        ).unique()
    )
    items = [
        {
            "id": f"alert-{alert.id}",
            "type": "alert",
            "title": f"{alert.hazard_type.title()} alert triggered",
            "detail": alert.district.name,
            "timestamp": alert.triggered_at,
        }
        for alert in alerts
    ]
    items += [
        {
            "id": f"feedback-{item.id}",
            "type": "feedback",
            "title": item.response_type.replace("_", " ").title(),
            "detail": item.district.name,
            "timestamp": item.received_at,
        }
        for item in feedback
    ]
    return sorted(items, key=lambda item: item["timestamp"], reverse=True)[:8]
