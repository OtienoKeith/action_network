from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, User
from ..schemas import SettingsUpdate, UserCreate, UserOut
from ..security import hash_password, require_admin


router = APIRouter(prefix="/admin", tags=["administration"])

SETTINGS = {
    "simulation_mode": True,
    "auto_trigger": True,
    "default_language": "English",
    "escalation_minutes": 30,
}


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_admin)) -> list[User]:
    return list(db.scalars(select(User).order_by(User.created_at.desc())))


@router.post("/users", response_model=UserOut, status_code=201)
def create_user(payload: UserCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)) -> User:
    user = User(
        username=payload.username,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=payload.role,
        district_id=payload.district_id,
        phone=payload.phone,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/settings")
def get_settings(_: User = Depends(require_admin)) -> dict:
    return SETTINGS


@router.put("/settings")
def update_settings(payload: SettingsUpdate, _: User = Depends(require_admin)) -> dict:
    SETTINGS.update(payload.model_dump(exclude_unset=True))
    return SETTINGS


@router.get("/audit")
def audit_log(db: Session = Depends(get_db), _: User = Depends(require_admin)) -> list[dict]:
    items = list(db.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(100)))
    return [
        {
            "id": item.id,
            "actor": item.actor,
            "action": item.action,
            "detail": item.detail,
            "created_at": item.created_at,
        }
        for item in items
    ]
