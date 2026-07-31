from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Alert, AuditLog, District, TriggerRule, User
from ..realtime import manager
from ..schemas import AlertOut, StatusUpdate, TriggerAlertRequest, TriggerRuleOut, TriggerRuleUpdate
from ..services.ml_service import predict_impact
from ..services.sms_service import format_alert_message, send_sms
from ..security import get_current_user


router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("", response_model=list[AlertOut])
def list_alerts(
    status: str | None = None,
    district_id: int | None = None,
    hazard_type: str | None = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[Alert]:
    query = select(Alert).options(joinedload(Alert.district)).order_by(Alert.triggered_at.desc())
    if status:
        query = query.where(Alert.status == status)
    if district_id:
        query = query.where(Alert.district_id == district_id)
    if hazard_type:
        query = query.where(Alert.hazard_type == hazard_type)
    return list(db.scalars(query.limit(limit)).unique())


@router.get("/triggers", response_model=list[TriggerRuleOut])
def get_trigger_rules(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[TriggerRule]:
    return list(db.scalars(select(TriggerRule).order_by(TriggerRule.hazard_type)))


@router.put("/triggers/{rule_id}", response_model=TriggerRuleOut)
def update_trigger_rule(
    rule_id: int,
    payload: TriggerRuleUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> TriggerRule:
    rule = db.get(TriggerRule, rule_id)
    if rule is None:
        raise HTTPException(status_code=404, detail="Trigger rule not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(rule, field, value)
    db.commit()
    db.refresh(rule)
    return rule


@router.get("/{alert_id}", response_model=AlertOut)
def get_alert(alert_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> Alert:
    alert = db.scalar(
        select(Alert).options(joinedload(Alert.district)).where(Alert.id == alert_id)
    )
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert


@router.post("/trigger", response_model=AlertOut, status_code=201)
async def trigger_alert(
    payload: TriggerAlertRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Alert:
    district = db.get(District, payload.district_id)
    if district is None:
        raise HTTPException(status_code=404, detail="District not found")
    prediction = predict_impact(
        payload.model_dump(),
        {
            "population": district.population,
            "livelihood_zone": district.livelihood_zone,
        },
    )
    alert = Alert(
        district_id=district.id,
        hazard_type=payload.hazard_type,
        impact_score=prediction["impact_score"],
        severity=prediction["severity"],
        action_required=payload.action_required,
        trigger_source=payload.trigger_source,
    )
    db.add(alert)
    db.add(
        AuditLog(
            actor=user.email,
            action="Alert triggered",
            detail=f"{payload.hazard_type} alert for {district.name}; score {prediction['impact_score']}.",
        )
    )
    db.commit()
    db.refresh(alert)
    alert = db.scalar(
        select(Alert).options(joinedload(Alert.district)).where(Alert.id == alert.id)
    )
    await manager.broadcast(
        "new_alert",
        {"id": alert.id, "district": district.name, "severity": alert.severity},
    )
    return alert


@router.put("/{alert_id}/status", response_model=AlertOut)
async def update_alert_status(
    alert_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> Alert:
    alert = db.get(Alert, alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = payload.status
    db.commit()
    alert = db.scalar(
        select(Alert).options(joinedload(Alert.district)).where(Alert.id == alert_id)
    )
    await manager.broadcast("alert_updated", {"id": alert.id, "status": alert.status})
    return alert


@router.post("/{alert_id}/send")
async def send_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> dict:
    alert = db.scalar(
        select(Alert).options(joinedload(Alert.district)).where(Alert.id == alert_id)
    )
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    message = format_alert_message(
        alert.hazard_type, alert.district.name, alert.action_required
    )
    result = send_sms(alert.district.focal_point_phone, message)
    audience = max(120, round(alert.district.population * 0.018))
    alert.sent_to_count += audience
    db.commit()
    await manager.broadcast(
        "alert_updated",
        {"id": alert.id, "sent_to_count": alert.sent_to_count},
    )
    return {
        "success": result.success,
        "simulated": result.simulated,
        "provider_id": result.provider_id,
        "recipient": result.recipient,
        "audience_reached": audience,
        "message": message,
    }
