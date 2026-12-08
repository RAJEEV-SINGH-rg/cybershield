from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import json
from datetime import datetime, timezone
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Incident, IncidentNote, AuditLog
from app.schemas.schemas import (
    IncidentCreate, IncidentUpdate, IncidentResponse, IncidentNoteCreate, IncidentNoteResponse
)

router = APIRouter(prefix="/incidents", tags=["Incidents"])

@router.get("", response_model=List[IncidentResponse])
def list_incidents(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    q = db.query(Incident).filter(Incident.org_id == current_user.org_id)
    if status:
        q = q.filter(Incident.status == status)
    if severity:
        q = q.filter(Incident.severity == severity)
    return q.order_by(Incident.created_at.desc()).all()

@router.post("", response_model=IncidentResponse)
def create_incident(
    data: IncidentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    now_iso = datetime.now(timezone.utc).isoformat()
    timeline = [{
        "timestamp": now_iso,
        "author": current_user.full_name,
        "action": f"Incident created with severity {data.severity}"
    }]
    
    incident = Incident(
        org_id=current_user.org_id,
        title=data.title,
        description=data.description,
        severity=data.severity,
        status="New",
        threat_category=data.threat_category,
        assigned_to="Security Analyst",
        evidence_refs=json.dumps(data.evidence_refs or []),
        timeline=json.dumps(timeline)
    )
    db.add(incident)
    
    audit = AuditLog(
        org_id=current_user.org_id,
        user_email=current_user.email,
        action="INCIDENT_CREATED",
        resource_type="Incident",
        details=f"Created incident '{data.title}'",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(incident)
    return incident

@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident(
    incident_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.org_id == current_user.org_id
    ).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return inc

@router.patch("/{incident_id}", response_model=IncidentResponse)
def update_incident(
    incident_id: str,
    data: IncidentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.org_id == current_user.org_id
    ).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    changes = []
    if data.title is not None:
        inc.title = data.title
        changes.append(f"Title updated to '{data.title}'")
    if data.description is not None:
        inc.description = data.description
    if data.severity is not None:
        inc.severity = data.severity
        changes.append(f"Severity changed to {data.severity}")
    if data.status is not None:
        inc.status = data.status
        changes.append(f"Status changed to {data.status}")
    if data.assigned_to is not None:
        inc.assigned_to = data.assigned_to
        changes.append(f"Assigned to {data.assigned_to}")
        
    inc.updated_at = datetime.now(timezone.utc)
    
    # Update timeline
    try:
        tl = json.loads(inc.timeline) if inc.timeline else []
    except Exception:
        tl = []
    tl.append({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "author": current_user.full_name,
        "action": "; ".join(changes) if changes else "Updated metadata"
    })
    inc.timeline = json.dumps(tl)
    
    audit = AuditLog(
        org_id=current_user.org_id,
        user_email=current_user.email,
        action="INCIDENT_UPDATED",
        resource_type="Incident",
        resource_id=inc.id,
        details=f"Updated incident {inc.title}: {', '.join(changes)}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(inc)
    return inc

@router.get("/{incident_id}/notes", response_model=List[IncidentNoteResponse])
def list_incident_notes(
    incident_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.org_id == current_user.org_id
    ).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    return db.query(IncidentNote).filter(IncidentNote.incident_id == incident_id).order_by(IncidentNote.created_at.asc()).all()

@router.post("/{incident_id}/notes", response_model=IncidentNoteResponse)
def add_incident_note(
    incident_id: str,
    data: IncidentNoteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.org_id == current_user.org_id
    ).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    note = IncidentNote(
        incident_id=incident_id,
        user_id=current_user.id,
        author_name=current_user.full_name,
        note=data.note
    )
    db.add(note)
    
    # Update timeline
    try:
        tl = json.loads(inc.timeline) if inc.timeline else []
    except Exception:
        tl = []
    tl.append({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "author": current_user.full_name,
        "action": f"Added note: '{data.note[:60]}...'"
    })
    inc.timeline = json.dumps(tl)
    inc.updated_at = datetime.now(timezone.utc)
    
    db.commit()
    db.refresh(note)
    return note
