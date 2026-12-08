import json
from sqlalchemy.orm import Session
from app.models.models import Scan, DetectionFinding
from app.detectors.url_detector import analyze_url
from app.detectors.email_detector import analyze_email
from app.detectors.file_detector import analyze_file_data
from app.detectors.privacy_detector import analyze_privacy
from app.detectors.quantum_detector import analyze_quantum_readiness

def run_scan(
    db: Session,
    org_id: str,
    user_id: str,
    scan_type: str,
    target: str,
    **kwargs
) -> Scan:
    """Executes the appropriate threat detector, records the scan job, and stores granular findings."""
    
    if scan_type == "url":
        result = analyze_url(target)
    elif scan_type == "email":
        result = analyze_email(
            content=kwargs.get("content", target),
            sender=kwargs.get("sender"),
            subject=kwargs.get("subject")
        )
    elif scan_type == "file":
        result = analyze_file_data(
            filename=target,
            content=kwargs.get("file_content", b"")
        )
    elif scan_type == "privacy":
        result = analyze_privacy(target)
    elif scan_type == "quantum":
        result = analyze_quantum_readiness(
            cipher_suite=kwargs.get("cipher_suite", "TLS_AES_128_GCM_SHA256"),
            public_key_algo=kwargs.get("public_key_algo", "RSA-2048"),
            key_exchange=kwargs.get("key_exchange", "ECDHE-RSA"),
            signature_algo=kwargs.get("signature_algo", "SHA256withRSA"),
            tls_version=kwargs.get("tls_version", "TLS 1.2"),
            retention_years=kwargs.get("retention_years", 10),
            config_text=kwargs.get("config_text")
        )
    else:
        raise ValueError(f"Unsupported scan type: {scan_type}")

    # Persist Scan record
    scan_obj = Scan(
        org_id=org_id,
        user_id=user_id,
        scan_type=scan_type,
        target=target[:490],
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        verdict=result["verdict"],
        confidence=result.get("confidence", 0.90),
        findings_summary=result["findings_summary"],
        details_json=json.dumps(result.get("details", {}))
    )
    db.add(scan_obj)
    db.flush() # get scan_obj.id

    # Persist Findings
    for item in result.get("findings", []):
        finding = DetectionFinding(
            scan_id=scan_obj.id,
            org_id=org_id,
            threat_category=item.get("threat_category", "General Indicator"),
            severity=item.get("severity", "Medium"),
            risk_score_contrib=item.get("risk_score_contrib", 10.0),
            evidence=item.get("evidence", ""),
            detection_method=item.get("detection_method", "Heuristic"),
            explanation=item.get("explanation", ""),
            mitigation=item.get("mitigation", ""),
            confidence=item.get("confidence", 0.90),
            status="Open"
        )
        db.add(finding)

    db.commit()
    db.refresh(scan_obj)
    return scan_obj
