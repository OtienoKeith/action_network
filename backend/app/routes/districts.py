from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Alert, District, Feedback, User
from ..security import get_current_user
from ..schemas import DistrictOut


router = APIRouter(prefix="/districts", tags=["districts"])


@router.get("", response_model=list[DistrictOut])
def list_districts(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[District]:
    return list(db.scalars(select(District).order_by(District.name)))


@router.get("/geojson")
def districts_geojson(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> dict:
    districts = list(db.scalars(select(District)))
    features = []
    for district in districts:
        latest = db.scalar(
            select(Alert)
            .where(Alert.district_id == district.id)
            .order_by(Alert.triggered_at.desc())
        )
        total = db.scalar(select(func.count(Feedback.id)).where(Feedback.district_id == district.id)) or 0
        confirmed = (
            db.scalar(
                select(func.sum(case((Feedback.response_type == "action_taken", 1), else_=0))).where(
                    Feedback.district_id == district.id
                )
            )
            or 0
        )
        features.append(
            {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [district.longitude, district.latitude]},
                "properties": {
                    "id": district.id,
                    "name": district.name,
                    "country": district.country,
                    "population": district.population,
                    "severity": latest.severity if latest else "low",
                    "impact_score": latest.impact_score if latest else 18,
                    "confirmation_rate": round(confirmed / total * 100) if total else 0,
                },
            }
        )
    return {"type": "FeatureCollection", "features": features}


@router.get("/{district_id}")
def get_district(district_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> dict:
    district = db.get(District, district_id)
    if district is None:
        raise HTTPException(status_code=404, detail="District not found")
    alerts = db.scalar(select(func.count(Alert.id)).where(Alert.district_id == district_id)) or 0
    responses = db.scalar(select(func.count(Feedback.id)).where(Feedback.district_id == district_id)) or 0
    confirmed = (
        db.scalar(
            select(func.count(Feedback.id)).where(
                Feedback.district_id == district_id,
                Feedback.response_type == "action_taken",
            )
        )
        or 0
    )
    return {
        **DistrictOut.model_validate(district).model_dump(),
        "stats": {
            "alerts": alerts,
            "responses": responses,
            "confirmation_rate": round(confirmed / responses * 100, 1) if responses else 0,
        },
    }
