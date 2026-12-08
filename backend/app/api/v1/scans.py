from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from typing import Optional, List
import json
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Scan, DetectionFinding, AuditLog
from app.schemas.schemas import (
    URLScanRequest, EmailScanRequest, PrivacyScanRequest, QuantumScanRequest,
    ScanResponse, FindingResponse
)
from app.detectors.engine import run_scan

router = APIRouter(prefix="/scans", tags=["Scans"])

@router.post("/url", response_model=ScanResponse)
def scan_url(data: URLScanRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not data.url or not data.url.strip():
        raise HTTPException(status_code=400, detail="URL cannot be empty")
        
    scan_obj = run_scan(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        scan_type="url",
        target=data.url.strip()
    )

    # Audit log
    audit = AuditLog(
        org_id=current_user.org_id,
        user_id=current_user.id,
        user_email=current_user.email,
        action="SCAN_URL_EXECUTED",
        resource_type="Scan",
        resource_id=scan_obj.id,
        details=f"URL scan on {data.url}. Score: {scan_obj.risk_score}, Verdict: {scan_obj.verdict}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    return {
        "id": scan_obj.id,
        "scan_type": scan_obj.scan_type,
        "target": scan_obj.target,
        "risk_score": scan_obj.risk_score,
        "risk_level": scan_obj.risk_level,
        "verdict": scan_obj.verdict,
        "confidence": scan_obj.confidence,
        "findings_summary": scan_obj.findings_summary,
        "details": scan_obj.get_details(),
        "findings": scan_obj.findings,
        "created_at": scan_obj.created_at
    }

@router.post("/email", response_model=ScanResponse)
def scan_email(data: EmailScanRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not data.content or not data.content.strip():
        raise HTTPException(status_code=400, detail="Email content cannot be empty")

    target_display = f"Subject: {data.subject or 'No Subject'} | From: {data.sender or 'Unknown'}"
    scan_obj = run_scan(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        scan_type="email",
        target=target_display[:490],
        content=data.content,
        sender=data.sender,
        subject=data.subject
    )

    audit = AuditLog(
        org_id=current_user.org_id,
        user_id=current_user.id,
        user_email=current_user.email,
        action="SCAN_EMAIL_EXECUTED",
        resource_type="Scan",
        resource_id=scan_obj.id,
        details=f"Email analysis. Score: {scan_obj.risk_score}, Verdict: {scan_obj.verdict}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    return {
        "id": scan_obj.id,
        "scan_type": scan_obj.scan_type,
        "target": scan_obj.target,
        "risk_score": scan_obj.risk_score,
        "risk_level": scan_obj.risk_level,
        "verdict": scan_obj.verdict,
        "confidence": scan_obj.confidence,
        "findings_summary": scan_obj.findings_summary,
        "details": scan_obj.get_details(),
        "findings": scan_obj.findings,
        "created_at": scan_obj.created_at
    }

@router.post("/file", response_model=ScanResponse)
async def scan_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Enforce 10MB file limit
    MAX_SIZE = 10 * 1024 * 1024
    content = await file.read(MAX_SIZE + 1)
    if len(content) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="File size exceeds maximum allowed limit of 10MB.")

    scan_obj = run_scan(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        scan_type="file",
        target=file.filename or "unknown_file",
        file_content=content
    )

    audit = AuditLog(
        org_id=current_user.org_id,
        user_id=current_user.id,
        user_email=current_user.email,
        action="SCAN_FILE_EXECUTED",
        resource_type="Scan",
        resource_id=scan_obj.id,
        details=f"File inspection for {file.filename}. Score: {scan_obj.risk_score}, Verdict: {scan_obj.verdict}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    return {
        "id": scan_obj.id,
        "scan_type": scan_obj.scan_type,
        "target": scan_obj.target,
        "risk_score": scan_obj.risk_score,
        "risk_level": scan_obj.risk_level,
        "verdict": scan_obj.verdict,
        "confidence": scan_obj.confidence,
        "findings_summary": scan_obj.findings_summary,
        "details": scan_obj.get_details(),
        "findings": scan_obj.findings,
        "created_at": scan_obj.created_at
    }

@router.post("/privacy", response_model=ScanResponse)
def scan_privacy(data: PrivacyScanRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not data.text or not data.text.strip():
        raise HTTPException(status_code=400, detail="Text for privacy assessment cannot be empty")

    preview_target = data.text.strip().replace("\n", " ")[:80] + ("..." if len(data.text) > 80 else "")
    scan_obj = run_scan(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        scan_type="privacy",
        target=f"Text sample: {preview_target}",
        content=data.text
    )

    audit = AuditLog(
        org_id=current_user.org_id,
        user_id=current_user.id,
        user_email=current_user.email,
        action="SCAN_PRIVACY_EXECUTED",
        resource_type="Scan",
        resource_id=scan_obj.id,
        details=f"Privacy scan executed. Score: {scan_obj.risk_score}, Verdict: {scan_obj.verdict}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    return {
        "id": scan_obj.id,
        "scan_type": scan_obj.scan_type,
        "target": scan_obj.target,
        "risk_score": scan_obj.risk_score,
        "risk_level": scan_obj.risk_level,
        "verdict": scan_obj.verdict,
        "confidence": scan_obj.confidence,
        "findings_summary": scan_obj.findings_summary,
        "details": scan_obj.get_details(),
        "findings": scan_obj.findings,
        "created_at": scan_obj.created_at
    }

@router.post("/quantum", response_model=ScanResponse)
def scan_quantum(data: QuantumScanRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    target_label = f"{data.public_key_algo} / {data.key_exchange} ({data.tls_version})"
    scan_obj = run_scan(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        scan_type="quantum",
        target=target_label,
        cipher_suite=data.cipher_suite,
        public_key_algo=data.public_key_algo,
        key_exchange=data.key_exchange,
        signature_algo=data.signature_algo,
        tls_version=data.tls_version,
        retention_years=data.retention_years or 10,
        config_text=data.config_text
    )

    audit = AuditLog(
        org_id=current_user.org_id,
        user_id=current_user.id,
        user_email=current_user.email,
        action="SCAN_QUANTUM_EXECUTED",
        resource_type="Scan",
        resource_id=scan_obj.id,
        details=f"Post-Quantum Cryptography Readiness assessment for {target_label}. Priority: {scan_obj.risk_score}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    return {
        "id": scan_obj.id,
        "scan_type": scan_obj.scan_type,
        "target": scan_obj.target,
        "risk_score": scan_obj.risk_score,
        "risk_level": scan_obj.risk_level,
        "verdict": scan_obj.verdict,
        "confidence": scan_obj.confidence,
        "findings_summary": scan_obj.findings_summary,
        "details": scan_obj.get_details(),
        "findings": scan_obj.findings,
        "created_at": scan_obj.created_at
    }

@router.get("", response_model=List[ScanResponse])
def list_scans(
    scan_type: Optional[str] = None,
    query: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    q = db.query(Scan).filter(Scan.org_id == current_user.org_id)
    if scan_type:
        q = q.filter(Scan.scan_type == scan_type)
    if query:
        q = q.filter(Scan.target.ilike(f"%{query}%"))
        
    scans = q.order_by(Scan.created_at.desc()).offset(offset).limit(limit).all()
    results = []
    for s in scans:
        results.append({
            "id": s.id,
            "scan_type": s.scan_type,
            "target": s.target,
            "risk_score": s.risk_score,
            "risk_level": s.risk_level,
            "verdict": s.verdict,
            "confidence": s.confidence,
            "findings_summary": s.findings_summary,
            "details": s.get_details(),
            "findings": s.findings,
            "created_at": s.created_at
        })
    return results

@router.get("/{scan_id}", response_model=ScanResponse)
def get_scan(scan_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    s = db.query(Scan).filter(Scan.id == scan_id, Scan.org_id == current_user.org_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Scan not found")
        
    return {
        "id": s.id,
        "scan_type": s.scan_type,
        "target": s.target,
        "risk_score": s.risk_score,
        "risk_level": s.risk_level,
        "verdict": s.verdict,
        "confidence": s.confidence,
        "findings_summary": s.findings_summary,
        "details": s.get_details(),
        "findings": s.findings,
        "created_at": s.created_at
    }
