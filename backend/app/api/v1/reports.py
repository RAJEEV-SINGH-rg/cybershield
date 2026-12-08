from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Scan, Incident, AuditLog, ThreatIndicator, Organization
from app.schemas.schemas import AuditLogResponse

router = APIRouter(tags=["Reports & Audit Logs"])

@router.get("/reports")
def list_available_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scans_count = db.query(Scan).filter(Scan.org_id == current_user.org_id).count()
    incidents_count = db.query(Incident).filter(Incident.org_id == current_user.org_id).count()
    
    return [
        {
            "id": "org-posture-comprehensive",
            "title": "Organizational Cyber Defense & Security Posture Report",
            "type": "Executive Summary",
            "format": "JSON / Downloadable",
            "scope": f"All telemetry ({scans_count} scans, {incidents_count} incidents)",
            "last_updated": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "quantum-migration-plan",
            "title": "NIST Post-Quantum Cryptography Migration Readiness Report",
            "type": "Cryptographic Architecture",
            "format": "JSON / Downloadable",
            "scope": "FIPS 203/204/205 evaluation and HNDL threat mitigation",
            "last_updated": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "privacy-exposure-audit",
            "title": "Data Minimization & PII/Secret Exposure Audit",
            "type": "Privacy & Compliance",
            "format": "JSON / Downloadable",
            "scope": "GDPR / CCPA / PCI-DSS pattern correlation",
            "last_updated": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "threat-intel-watchlist",
            "title": "Active Threat Intelligence Watchlist & Blocked IOCs",
            "type": "Defensive Operations",
            "format": "JSON / Downloadable",
            "scope": "Curated IPs, domains, hashes, and sinkholed targets",
            "last_updated": datetime.now(timezone.utc).isoformat()
        }
    ]

@router.get("/reports/download/{report_id}")
def download_report(report_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    org = db.query(Organization).filter(Organization.id == current_user.org_id).first()
    scans = db.query(Scan).filter(Scan.org_id == current_user.org_id).all()
    incidents = db.query(Incident).filter(Incident.org_id == current_user.org_id).all()
    indicators = db.query(ThreatIndicator).filter(ThreatIndicator.org_id == current_user.org_id).all()

    report_payload = {
        "report_id": report_id,
        "platform": "CipherGuard AI — Adaptive Cyber Defense & Quantum-Ready Security",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "generated_by": current_user.email,
        "organization": {
            "name": org.name if org else "Default Org",
            "id": current_user.org_id
        },
        "disclaimer": "Defensive security analysis results are heuristic and evidence-based. Simulated sandbox actions are clearly labeled.",
        "metrics_summary": {
            "total_scans_conducted": len(scans),
            "open_incidents": len([i for i in incidents if i.status != "Closed"]),
            "indexed_indicators": len(indicators),
            "blocked_in_sandbox": len([i for i in indicators if i.is_blocked])
        },
        "scans": [{
            "id": s.id,
            "type": s.scan_type,
            "target": s.target,
            "risk_score": s.risk_score,
            "risk_level": s.risk_level,
            "verdict": s.verdict,
            "confidence": s.confidence,
            "summary": s.findings_summary,
            "created_at": s.created_at.isoformat()
        } for s in scans[:20]],
        "incidents": [{
            "id": i.id,
            "title": i.title,
            "severity": i.severity,
            "status": i.status,
            "threat_category": i.threat_category,
            "assigned_to": i.assigned_to,
            "created_at": i.created_at.isoformat()
        } for i in incidents],
        "indicators": [{
            "type": ind.indicator_type,
            "value": ind.value,
            "severity": ind.severity,
            "is_blocked": ind.is_blocked,
            "source": ind.source
        } for ind in indicators]
    }

    # Record audit log
    audit = AuditLog(
        org_id=current_user.org_id,
        user_email=current_user.email,
        action="REPORT_EXPORTED",
        resource_type="Report",
        resource_id=report_id,
        details=f"Exported security report '{report_id}'",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    return JSONResponse(
        content=report_payload,
        headers={"Content-Disposition": f"attachment; filename=cipherguard_{report_id}_{datetime.now().strftime('%Y%m%d')}.json"}
    )

@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(AuditLog).filter(
        AuditLog.org_id == current_user.org_id
    ).order_by(AuditLog.created_at.desc()).offset(offset).limit(limit).all()
