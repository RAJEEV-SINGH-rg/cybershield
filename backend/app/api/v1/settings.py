from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
import json
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, IntegrationSetting, Notification, AuditLog
from app.schemas.schemas import (
    IntegrationSettingResponse, IntegrationSettingUpdate, NotificationResponse
)

router = APIRouter(tags=["Settings & Notifications"])

@router.get("/settings/integrations", response_model=List[IntegrationSettingResponse])
def get_integrations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(IntegrationSetting).filter(
        IntegrationSetting.org_id == current_user.org_id
    ).all()

@router.patch("/settings/integrations", response_model=IntegrationSettingResponse)
def update_integration(
    data: IntegrationSettingUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    setting = db.query(IntegrationSetting).filter(
        IntegrationSetting.org_id == current_user.org_id,
        IntegrationSetting.provider_name == data.provider_name
    ).first()

    masked_key = ""
    if data.api_key:
        masked_key = f"{data.api_key[:4]}••••••••••••••••"

    if not setting:
        setting = IntegrationSetting(
            org_id=current_user.org_id,
            provider_type=data.provider_type,
            provider_name=data.provider_name,
            is_enabled=data.is_enabled,
            config_masked=json.dumps({"api_key_masked": masked_key, "status": "Connected" if data.is_enabled else "Disabled"})
        )
        db.add(setting)
    else:
        setting.is_enabled = data.is_enabled
        if data.api_key:
            setting.config_masked = json.dumps({"api_key_masked": masked_key, "status": "Connected" if data.is_enabled else "Disabled"})
        else:
            try:
                curr = json.loads(setting.config_masked)
                curr["status"] = "Connected" if data.is_enabled else "Disabled"
                setting.config_masked = json.dumps(curr)
            except Exception:
                pass
        setting.updated_at = datetime.now(timezone.utc)

    audit = AuditLog(
        org_id=current_user.org_id,
        user_email=current_user.email,
        action="INTEGRATION_UPDATED",
        resource_type="IntegrationSetting",
        details=f"Updated integration {data.provider_name}. Enabled: {data.is_enabled}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(setting)
    return setting

@router.get("/notifications", response_model=List[NotificationResponse])
def get_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Notification).filter(
        Notification.org_id == current_user.org_id
    ).order_by(Notification.created_at.desc()).limit(30).all()

@router.patch("/notifications/{notif_id}/read", response_model=NotificationResponse)
def mark_notification_read(notif_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(
        Notification.id == notif_id,
        Notification.org_id == current_user.org_id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
        
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif

@router.post("/notifications/mark-all-read")
def mark_all_read(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(
        Notification.org_id == current_user.org_id
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read"}
