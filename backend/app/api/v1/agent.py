from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, AgentInvestigation, AgentAction
from app.schemas.schemas import (
    AgentInvestigationRequest, AgentInvestigationResponse, AgentActionResponse
)
from app.agents.security_agent import (
    run_agent_investigation, approve_agent_action, reject_agent_action
)

router = APIRouter(prefix="/agent", tags=["AI Security Agent"])

@router.post("/investigations", response_model=AgentInvestigationResponse)
def create_investigation(
    data: AgentInvestigationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inv = run_agent_investigation(
        db=db,
        org_id=current_user.org_id,
        user_email=current_user.email,
        task_description=data.task_description,
        incident_id=data.incident_id,
        scan_id=data.scan_id
    )
    
    actions = db.query(AgentAction).filter(AgentAction.investigation_id == inv.id).all()
    return {
        "id": inv.id,
        "title": inv.title,
        "status": inv.status,
        "summary": inv.summary,
        "correlated_indicators": inv.correlated_indicators,
        "hypothesis": inv.hypothesis,
        "remediation_plan": inv.remediation_plan,
        "timeline": inv.timeline,
        "actions": actions,
        "created_at": inv.created_at
    }

@router.get("/investigations", response_model=List[AgentInvestigationResponse])
def list_investigations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    invs = db.query(AgentInvestigation).filter(
        AgentInvestigation.org_id == current_user.org_id
    ).order_by(AgentInvestigation.created_at.desc()).all()
    
    results = []
    for inv in invs:
        actions = db.query(AgentAction).filter(AgentAction.investigation_id == inv.id).all()
        results.append({
            "id": inv.id,
            "title": inv.title,
            "status": inv.status,
            "summary": inv.summary,
            "correlated_indicators": inv.correlated_indicators,
            "hypothesis": inv.hypothesis,
            "remediation_plan": inv.remediation_plan,
            "timeline": inv.timeline,
            "actions": actions,
            "created_at": inv.created_at
        })
    return results

@router.get("/investigations/{inv_id}", response_model=AgentInvestigationResponse)
def get_investigation(
    inv_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inv = db.query(AgentInvestigation).filter(
        AgentInvestigation.id == inv_id,
        AgentInvestigation.org_id == current_user.org_id
    ).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation not found")
        
    actions = db.query(AgentAction).filter(AgentAction.investigation_id == inv.id).all()
    return {
        "id": inv.id,
        "title": inv.title,
        "status": inv.status,
        "summary": inv.summary,
        "correlated_indicators": inv.correlated_indicators,
        "hypothesis": inv.hypothesis,
        "remediation_plan": inv.remediation_plan,
        "timeline": inv.timeline,
        "actions": actions,
        "created_at": inv.created_at
    }

@router.post("/actions/{action_id}/approve", response_model=AgentActionResponse)
def approve_action(
    action_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        action = approve_agent_action(db, action_id, current_user.org_id, current_user.email)
        return action
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/actions/{action_id}/reject", response_model=AgentActionResponse)
def reject_action(
    action_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        action = reject_agent_action(db, action_id, current_user.org_id, current_user.email)
        return action
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
