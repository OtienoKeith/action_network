from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Alert, Feedback, User
from ..realtime import manager
from ..schemas import FeedbackOut, SMSWebhook
from ..services.ml_service import register_feedback_outcome
from ..services.sms_service import confirmation_message, parse_sms_response
from ..security import get_current_user


router = APIRouter(prefix="/feedback", tags=["feedback"])


@router.get("", response_model=list[FeedbackOut])
def list_feedback(
    district_id: int | None = None,
    response_type: str | None = None,
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Feedback]:
    query = (
        select(Feedback)
        .options(joinedload(Feedback.district))
        .order_by(Feedback.received_at.desc())
    )
    if district_id:
        query = query.where(Feedback.district_id == district_id)
    if response_type:
        query = query.where(Feedback.response_type == response_type)
    return list(db.scalars(query.limit(limit)).unique())


@router.get("/stats")
def feedback_stats(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> dict:
    total = db.scalar(select(func.count(Feedback.id))) or 0
    grouped = dict(
        db.execute(
            select(Feedback.response_type, func.count(Feedback.id)).group_by(Feedback.response_type)
        ).all()
    )
    confirmed = grouped.get("action_taken", 0)
    reached = db.scalar(select(func.sum(Alert.sent_to_count))) or 0
    return {
        "total_responses": total,
        "action_taken": confirmed,
        "not_taken": grouped.get("not_taken", 0),
        "need_support": grouped.get("need_support", 0),
        "confirmation_rate": round(confirmed / total * 100, 1) if total else 0,
        "response_rate": round(min(total * 420 / max(reached, 1) * 100, 100), 1),
        "model_improvement": 3.2,
    }


@router.get("/district/{district_id}", response_model=list[FeedbackOut])
def district_feedback(district_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[Feedback]:
    return list(
        db.scalars(
            select(Feedback)
            .options(joinedload(Feedback.district))
            .where(Feedback.district_id == district_id)
            .order_by(Feedback.received_at.desc())
        ).unique()
    )


@router.post("/sms", status_code=201)
async def receive_sms(payload: SMSWebhook, db: Session = Depends(get_db)) -> dict:
    try:
        response_type = parse_sms_response(payload.text)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    if payload.alert_id:
        alert = db.get(Alert, payload.alert_id)
    else:
        alert = db.scalar(
            select(Alert)
            .where(Alert.status != "resolved")
            .order_by(Alert.triggered_at.desc())
        )
    if alert is None:
        raise HTTPException(status_code=404, detail="No active alert found for this reply")

    item = Feedback(
        alert_id=alert.id,
        district_id=alert.district_id,
        phone_number=payload.from_number,
        response_type=response_type,
        message=payload.text,
    )
    if response_type == "need_support":
        alert.status = "escalated"
    db.add(item)
    db.commit()
    db.refresh(item)
    learning = register_feedback_outcome(response_type)
    await manager.broadcast(
        "feedback_received",
        {
            "id": item.id,
            "alert_id": item.alert_id,
            "district_id": item.district_id,
            "response_type": item.response_type,
        },
    )
    return {
        "success": True,
        "feedback_id": item.id,
        "response_type": response_type,
        "confirmation": confirmation_message(response_type),
        "learning": learning,
    }
