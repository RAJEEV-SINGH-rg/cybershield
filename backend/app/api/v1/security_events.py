from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, DetectionFinding, ThreatIndicator, LoginEvent, AuditLog
from app.schemas.schemas import (
    FindingResponse, IndicatorCreate, IndicatorResponse, LoginEventResponse
)
from app.detectors.identity_detector import analyze_login_event
import json

router = APIRouter(tags=["Security Events & Threat Intel"])

@router.get("/findings", response_model=List[FindingResponse])
def list_findings(
    severity: Optional[str] = None,
    category: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    q = db.query(DetectionFinding).filter(DetectionFinding.org_id == current_user.org_id)
    if severity:
        q = q.filter(DetectionFinding.severity == severity)
    if category:
        q = q.filter(DetectionFinding.threat_category.ilike(f"%{category}%"))
    return q.order_by(DetectionFinding.created_at.desc()).offset(offset).limit(limit).all()

@router.get("/indicators", response_model=List[IndicatorResponse])
def list_indicators(
    indicator_type: Optional[str] = None,
    query: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    q = db.query(ThreatIndicator).filter(ThreatIndicator.org_id == current_user.org_id)
    if indicator_type:
        q = q.filter(ThreatIndicator.indicator_type == indicator_type)
    if query:
        q = q.filter(ThreatIndicator.value.ilike(f"%{query}%"))
    return q.order_by(ThreatIndicator.last_seen.desc()).all()

@router.post("/indicators", response_model=IndicatorResponse)
def create_indicator(data: IndicatorCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ind = ThreatIndicator(
        org_id=current_user.org_id,
        indicator_type=data.indicator_type,
        value=data.value.strip(),
        severity=data.severity,
        confidence=data.confidence,
        source="Manual Analyst Submission",
        notes=data.notes or "",
        tags=data.tags or ""
    )
    db.add(ind)
    
    audit = AuditLog(
        org_id=current_user.org_id,
        user_email=current_user.email,
        action="INDICATOR_CREATED",
        resource_type="ThreatIndicator",
        details=f"Added {data.indicator_type} indicator: {data.value}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(ind)
    return ind

@router.patch("/indicators/{indicator_id}/toggle-block", response_model=IndicatorResponse)
def toggle_block_indicator(indicator_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ind = db.query(ThreatIndicator).filter(ThreatIndicator.id == indicator_id, ThreatIndicator.org_id == current_user.org_id).first()
    if not ind:
        raise HTTPException(status_code=404, detail="Indicator not found")
        
    ind.is_blocked = not ind.is_blocked
    
    audit = AuditLog(
        org_id=current_user.org_id,
        user_email=current_user.email,
        action="INDICATOR_BLOCK_TOGGLED",
        resource_type="ThreatIndicator",
        resource_id=ind.id,
        details=f"Set blocked state of {ind.value} to {ind.is_blocked} in local sandbox policy.",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(ind)
    return ind

@router.get("/login-events", response_model=List[LoginEventResponse])
def list_login_events(
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(LoginEvent).filter(
        LoginEvent.org_id == current_user.org_id
    ).order_by(LoginEvent.created_at.desc()).offset(offset).limit(limit).all()

@router.post("/login-events/simulate", response_model=LoginEventResponse)
def simulate_login_event(
    user_identifier: str = "analyst@cipherguard.ai",
    event_type: str = "failed",
    ip_address: str = "198.51.100.44",
    location: str = "Tokyo, Japan",
    user_agent: str = "Mozilla/5.0 (X11; Linux x86_64; HeadlessChrome)",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Query previous events for this user to evaluate impossible travel
    prev_events = db.query(LoginEvent).filter(
        LoginEvent.org_id == current_user.org_id,
        LoginEvent.user_identifier == user_identifier
    ).order_by(LoginEvent.created_at.desc()).limit(3).all()
    
    prev_dicts = [{"location": p.location, "event_type": p.event_type} for p in prev_events]
    analysis = analyze_login_event(
        user_identifier=user_identifier,
        event_type=event_type,
        ip_address=ip_address,
        user_agent=user_agent,
        location=location,
        previous_events=prev_dicts
    )

    ev = LoginEvent(
        org_id=current_user.org_id,
        user_identifier=user_identifier,
        event_type=event_type,
        ip_address=ip_address,
        user_agent=user_agent,
        location=location,
        country="Japan" if "Tokyo" in location else "United States",
        risk_score=analysis["risk_score"],
        risk_indicators=json.dumps(analysis["risk_indicators"])
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return ev
