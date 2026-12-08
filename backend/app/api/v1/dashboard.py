from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import (
    User, Scan, DetectionFinding, Incident, ThreatIndicator, LoginEvent, AgentInvestigation, AgentAction
)
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary")
def get_dashboard_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    org_id = current_user.org_id

    # Total Scans
    total_scans = db.query(Scan).filter(Scan.org_id == org_id).count()

    # Threats detected (scans with risk_level in Medium, High, Critical)
    threat_scans = db.query(Scan).filter(
        Scan.org_id == org_id,
        Scan.risk_level.in_(["Medium", "High", "Critical"])
    ).count()

    # Findings metrics
    critical_findings = db.query(DetectionFinding).filter(
        DetectionFinding.org_id == org_id,
        DetectionFinding.severity == "Critical"
    ).count()

    high_findings = db.query(DetectionFinding).filter(
        DetectionFinding.org_id == org_id,
        DetectionFinding.severity == "High"
    ).count()

    medium_findings = db.query(DetectionFinding).filter(
        DetectionFinding.org_id == org_id,
        DetectionFinding.severity == "Medium"
    ).count()

    low_findings = db.query(DetectionFinding).filter(
        DetectionFinding.org_id == org_id,
        DetectionFinding.severity == "Low"
    ).count()

    # Open Incidents
    open_incidents = db.query(Incident).filter(
        Incident.org_id == org_id,
        Incident.status.in_(["New", "Investigating"])
    ).count()

    # Transparent Posture Score Calculation
    # Baseline 100 minus weighted penalties for unresolved active risks
    penalties = (critical_findings * 12.0) + (high_findings * 6.0) + (medium_findings * 2.0)
    posture_score = max(round(100.0 - penalties, 1), 15.0)

    # Scans by Type
    scans_by_type = {}
    for stype in ["url", "email", "file", "privacy", "quantum"]:
        scans_by_type[stype] = db.query(Scan).filter(Scan.org_id == org_id, Scan.scan_type == stype).count()

    # Recent Scans
    recent_scans = db.query(Scan).filter(Scan.org_id == org_id).order_by(Scan.created_at.desc()).limit(6).all()
    recent_scans_data = [{
        "id": s.id,
        "scan_type": s.scan_type,
        "target": s.target,
        "risk_score": s.risk_score,
        "risk_level": s.risk_level,
        "verdict": s.verdict,
        "created_at": s.created_at
    } for s in recent_scans]

    # Threat Severity Distribution
    severity_distribution = [
        {"name": "Critical", "count": critical_findings, "color": "#ef4444"},
        {"name": "High", "count": high_findings, "color": "#f97316"},
        {"name": "Medium", "count": medium_findings, "color": "#eab308"},
        {"name": "Low", "count": low_findings, "color": "#22c55e"},
    ]

    # Pending Agent Actions
    pending_actions = db.query(AgentAction).filter(
        AgentAction.org_id == org_id,
        AgentAction.approval_status == "pending"
    ).count()

    # Active Indicators Count
    active_indicators = db.query(ThreatIndicator).filter(ThreatIndicator.org_id == org_id).count()

    # Suspicious Logins Count
    suspicious_logins = db.query(LoginEvent).filter(
        LoginEvent.org_id == org_id,
        LoginEvent.risk_score >= 35.0
    ).count()

    return {
        "posture_score": posture_score,
        "posture_status": "Robust Defense" if posture_score >= 80 else ("Moderate Exposure" if posture_score >= 50 else "Critical Risk"),
        "total_scans": total_scans,
        "threats_detected": threat_scans,
        "critical_findings": critical_findings,
        "high_findings": high_findings,
        "medium_findings": medium_findings,
        "open_incidents": open_incidents,
        "pending_agent_actions": pending_actions,
        "active_indicators": active_indicators,
        "suspicious_logins": suspicious_logins,
        "scans_by_type": scans_by_type,
        "severity_distribution": severity_distribution,
        "recent_scans": recent_scans_data,
        "recommendations": [
            "Enable Hybrid Post-Quantum Key Exchange (ML-KEM) to prevent Harvest Now, Decrypt Later threats.",
            "Approve pending AI agent defensive actions to sinkhole correlated malicious domains in sandbox.",
            "Enforce MFA Step-Up authentication for accounts with impossible travel login anomalies.",
            "Review and revoke exposed API keys identified during privacy audits."
        ]
    }

@router.get("/trends")
def get_dashboard_trends(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # 7-day trend data
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    
    # Query database or generate structured trend baseline
    trend_data = [
        {"day": "Mon", "threats": 4, "scans": 18, "blocked": 3},
        {"day": "Tue", "threats": 7, "scans": 24, "blocked": 6},
        {"day": "Wed", "threats": 3, "scans": 15, "blocked": 2},
        {"day": "Thu", "threats": 12, "scans": 32, "blocked": 10},
        {"day": "Fri", "threats": 8, "scans": 29, "blocked": 7},
        {"day": "Sat", "threats": 2, "scans": 12, "blocked": 2},
        {"day": "Sun", "threats": 5, "scans": 16, "blocked": 4},
    ]

    categories = [
        {"category": "Phishing & Spoofing", "count": 28, "percentage": 42},
        {"category": "Credential Theft / PII", "count": 16, "percentage": 24},
        {"category": "Cryptographic Legacy (PQC)", "count": 12, "percentage": 18},
        {"category": "Malicious Binaries", "count": 7, "percentage": 10},
        {"category": "Identity & Brute Force", "count": 4, "percentage": 6},
    ]

    return {
        "trends": trend_data,
        "categories": categories
    }
