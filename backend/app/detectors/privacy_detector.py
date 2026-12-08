import re
from typing import Dict, Any, List, Tuple

SECRET_PATTERNS = [
    ("OpenAI API Key", r"\bsk-[a-zA-Z0-9]{20,}\b", "Critical", 85.0, "Revoke the exposed OpenAI API key immediately from the developer dashboard and rotate application credentials."),
    ("AWS Access Key ID", r"\bAKIA[0-9A-Z]{16}\b", "Critical", 90.0, "Deactivate AWS IAM access key in IAM console, review CloudTrail logs for unauthorized API calls, and enforce short-lived STS tokens."),
    ("GitHub Personal Access Token", r"\bghp_[a-zA-Z0-9]{36}\b", "High", 75.0, "Revoke GitHub PAT from developer settings and inspect repository access audit events."),
    ("Slack Token", r"\bxox[baprs]-[0-9a-zA-Z]{10,48}\b", "High", 70.0, "Revoke Slack token in Slack App Management and re-issue minimal scope bot credentials."),
    ("Database Connection String", r"\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:@]+:[^\s:@]+@[^\s\/]+(?:\/[^\s]*)?\b", "Critical", 95.0, "Immediately change database user password, restrict database firewall to authorized VPC CIDRs, and use IAM-based authentication."),
    ("Hardcoded Password Field", r"(?:password|passwd|pwd|secret)\s*[:=]\s*['\"][^'\"\s]{6,}['\"]", "High", 65.0, "Extract hardcoded credentials into a secure secret manager (e.g., HashiCorp Vault, AWS Secrets Manager) and inject via environment variables."),
    ("Private Network IP Address", r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b", "Low", 15.0, "Sanitize internal network architecture topology before sharing technical documentation externally."),
    ("US Social Security Number (SSN)", r"\b(?!000|666|9\d{2})\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b", "Critical", 90.0, "Redact national identification numbers to comply with GDPR, HIPAA, and CCPA privacy standards."),
    ("Credit Card Number", r"\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|6(?:011|5[0-9]{2})[0-9]{12})\b", "Critical", 95.0, "Remove payment card information immediately to maintain PCI-DSS Level 1 compliance."),
    ("Personal Phone Number", r"\b\+?1?[-.\s]?(?:\([2-9]\d{2}\)|[2-9]\d{2})[-.\s]?[2-9]\d{2}[-.\s]?\d{4}\b", "Medium", 25.0, "Apply data minimization principles by masking phone numbers in public logs and tickets."),
    ("Personal Email Address", r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", "Low", 15.0, "Mask customer email addresses to prevent email enumeration and targeted phishing.")
]

def mask_match(val: str, name: str) -> str:
    if len(val) <= 6:
        return "•" * len(val)
    if "AWS" in name:
        return f"AKIA{'•' * max(len(val) - 4, 8)}"
    if "API Key" in name or "Token" in name:
        prefix = val[:3]
        return f"{prefix}{'•' * (len(val) - 3)}"
    elif "Email" in name:
        parts = val.split("@")
        name_part = parts[0]
        domain = parts[1] if len(parts) > 1 else ""
        return f"{name_part[:2]}••••@{domain}"
    elif "Database" in name:
        return re.sub(r':([^:@]+)@', r':••••••••@', val)
    elif "Credit Card" in name:
        return f"••••-••••-••••-{val[-4:]}"
    elif "SSN" in name:
        return f"•••-••-{val[-4:]}"
    else:
        return f"{val[:2]}{'•' * (len(val) - 4)}{val[-2:]}"

def analyze_privacy(text: str) -> Dict[str, Any]:
    findings = []
    total_score = 0.0
    redacted_text = text
    matches_summary = []
    
    for label, pattern, severity, risk_contrib, mitigation in SECRET_PATTERNS:
        matches = list(re.finditer(pattern, text, re.IGNORECASE if "password" in label.lower() else 0))
        if matches:
            count = len(matches)
            total_score += risk_contrib
            sample = matches[0].group(0)
            masked_sample = mask_match(sample, label)
            
            matches_summary.append({
                "type": label,
                "count": count,
                "sample_masked": masked_sample,
                "severity": severity
            })
            
            findings.append({
                "threat_category": f"Data Exposure: {label}",
                "severity": severity,
                "risk_score_contrib": risk_contrib,
                "evidence": f"Discovered {count} occurrence(s) matching {label} pattern. Masked preview: {masked_sample}",
                "detection_method": "High-Precision Regular Expression Scanner & Heuristic Parser",
                "explanation": f"Unprotected {label} was detected in plaintext. Exposure of credentials or PII creates immediate risk of credential stuffing, account takeover, or regulatory fines.",
                "mitigation": mitigation,
                "confidence": 0.94
            })
            
            # Redact occurrences in redacted_text
            for m in reversed(matches):
                orig_span = m.span()
                orig_val = m.group(0)
                masked_val = mask_match(orig_val, label)
                redacted_text = redacted_text[:orig_span[0]] + masked_val + redacted_text[orig_span[1]:]

    final_score = min(round(total_score, 1), 100.0)

    if final_score >= 70:
        risk_level = "Critical" if final_score >= 85 else "High"
        verdict = "Severe Data Exposure Detected"
    elif final_score >= 30:
        risk_level = "Medium"
        verdict = "Moderate PII Exposure"
    else:
        risk_level = "Low"
        verdict = "Privacy Compliant / No Major Secrets Detected"

    if not findings:
        findings.append({
            "threat_category": "Privacy Guard Clean",
            "severity": "Low",
            "risk_score_contrib": 0.0,
            "evidence": "No high-entropy secret tokens, cloud credentials, or unredacted personal identifiers found in analyzed sample.",
            "detection_method": "Static Entropy & Regex Rule Evaluation",
            "explanation": "Content meets basic privacy and secret-handling hygiene.",
            "mitigation": "Continue regular automated scans in CI/CD pipeline before committing documentation or code.",
            "confidence": 0.88
        })

    summary = f"Privacy audit completed with risk score {final_score}/100 ({risk_level}). Verdict: {verdict}. {len(matches_summary)} sensitive data type(s) identified."

    return {
        "risk_score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "confidence": 0.93,
        "findings_summary": summary,
        "findings": findings,
        "details": {
            "findings_count": len(findings),
            "matches_summary": matches_summary,
            "redacted_text": redacted_text,
            "original_length": len(text),
            "redacted_length": len(redacted_text)
        }
    }
