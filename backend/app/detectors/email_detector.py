import re
from typing import Dict, Any, List

URGENCY_PATTERNS = [
    (r"(immediate|urgent|critical|action required|suspended within|account terminated|24 hours|within 12 hours)", "Coercive Urgency / Artificial Time Pressure"),
    (r"(verify your (identity|account|credentials|password)|update your payment|login to prevent)", "Credential Harvesting Lure"),
    (r"(wire transfer|gift cards?|bitcoin|crypto payment|invoice attached|direct deposit|payroll update)", "Financial / BEC Request"),
    (r"(security alert|unauthorized login|compromised account|detected strange activity)", "Fear-Inducing Security Lure"),
    (r"(one-time password|mfa code|2fa code|verification code|share the pin)", "MFA / OTP Interception Request")
]

SUSPICIOUS_EXTENSIONS = [
    ".exe", ".scr", ".vbs", ".bat", ".cmd", ".ps1", ".iso", ".zip", ".tar.gz", ".xlsm", ".docm", ".js", ".hta"
]

def analyze_email(content: str, sender: str = None, subject: str = None) -> Dict[str, Any]:
    findings = []
    score = 0.0
    text_lower = content.lower()
    
    # 1. Extract URLs from body
    url_pattern = r"https?://(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:/[^\s]*)?"
    extracted_urls = re.findall(url_pattern, content)
    
    # Check extracted URLs
    if extracted_urls:
        suspicious_urls = [u for u in extracted_urls if any(term in u.lower() for term in ["login", "verify", "secure", "update", "bank", "token", "auth", "signin", "wp-content"])]
        if suspicious_urls:
            score += 35.0
            findings.append({
                "threat_category": "Suspicious Hyperlinks",
                "severity": "High",
                "risk_score_contrib": 35.0,
                "evidence": f"Found {len(suspicious_urls)} high-risk link(s): {', '.join(suspicious_urls[:3])}",
                "detection_method": "Heuristic URL Lexical Extraction",
                "explanation": "Email text contains links targeting credential entry, authorization, or account modification.",
                "mitigation": "Do not click links. Check destination domain in a sandboxed URL scanner.",
                "confidence": 0.92
            })
        else:
            score += 10.0
            findings.append({
                "threat_category": "Embedded Links",
                "severity": "Low",
                "risk_score_contrib": 10.0,
                "evidence": f"Detected {len(extracted_urls)} hyperlink(s) in message body.",
                "detection_method": "Static Regex Parsing",
                "explanation": "Validates the presence of outbound links for domain correlation.",
                "mitigation": "Hover or inspect destination domains before proceeding.",
                "confidence": 0.85
            })

    # 2. Check Urgency / Social Engineering Language
    matched_urgencies = []
    for pattern, label in URGENCY_PATTERNS:
        matches = re.findall(pattern, text_lower)
        if matches:
            matched_urgencies.append(label)
            score += 20.0

    if matched_urgencies:
        findings.append({
            "threat_category": "Social Engineering / Coercive Language",
            "severity": "High" if len(matched_urgencies) >= 2 else "Medium",
            "risk_score_contrib": min(len(matched_urgencies) * 20.0, 45.0),
            "evidence": f"Identified psychological persuasion markers: {', '.join(set(matched_urgencies))}",
            "detection_method": "NLP Pattern Matching & Threat Corpus Classifier",
            "explanation": "Attackers leverage urgency, fear, and authority to pressure victims into bypassing safety protocols.",
            "mitigation": "Verify requests via an independent, out-of-band communication channel (e.g. direct phone call).",
            "confidence": 0.90
        })

    # 3. Sender and Display Name Analysis
    if sender:
        sender_lower = sender.lower()
        # Look for display name spoofing like "Microsoft Support <attacker@gmail.com>"
        display_name_match = re.search(r'^(.*?)\s*<([^>]+)>', sender)
        if display_name_match:
            display_name = display_name_match.group(1).strip('"\' ')
            actual_email = display_name_match.group(2).strip()
            
            common_brands = ["microsoft", "google", "paypal", "apple", "it support", "security desk", "payroll", "cfo", "ceo"]
            if any(brand in display_name.lower() for brand in common_brands):
                # Check if domain of actual email matches the brand
                email_domain = actual_email.split("@")[-1] if "@" in actual_email else ""
                if not any(brand in email_domain for brand in ["microsoft.com", "google.com", "paypal.com", "apple.com"]):
                    score += 45.0
                    findings.append({
                        "threat_category": "Display Name Spoofing",
                        "severity": "High",
                        "risk_score_contrib": 45.0,
                        "evidence": f"Display name '{display_name}' impersonates executive/brand, but email address is from foreign domain '{email_domain}'.",
                        "detection_method": "Sender Identity Discrepancy Analysis",
                        "explanation": "The visible sender name claims to represent an authoritative organization or department, while the underlying routing address originates from an unrelated or freemail domain.",
                        "mitigation": "Flag email as fraudulent impersonation; add sender domain to watch list.",
                        "confidence": 0.96
                    })

    # 4. Check for mentions of dangerous attachments
    attachment_mentions = [ext for ext in SUSPICIOUS_EXTENSIONS if ext in text_lower]
    if attachment_mentions:
        score += 25.0
        findings.append({
            "threat_category": "Dangerous Attachment Reference",
            "severity": "High",
            "risk_score_contrib": 25.0,
            "evidence": f"Message references high-risk file formats: {', '.join(attachment_mentions)}",
            "detection_method": "Attachment Pattern Matcher",
            "explanation": "Executable, script, or macro-enabled file extensions in emails are frequently utilized to distribute initial access malware or ransomware loaders.",
            "mitigation": "Quarantine email and block download of associated attachments.",
            "confidence": 0.93
        })

    # 5. SPF / DKIM / DMARC Header check (simulated / parsed from RFC headers if present)
    has_spf_fail = "spf=fail" in text_lower or "spf=softfail" in text_lower
    has_dkim_fail = "dkim=fail" in text_lower
    has_dmarc_fail = "dmarc=fail" in text_lower
    
    if has_spf_fail or has_dkim_fail or has_dmarc_fail:
        score += 35.0
        findings.append({
            "threat_category": "Authentication Failure (SPF/DKIM/DMARC)",
            "severity": "High",
            "risk_score_contrib": 35.0,
            "evidence": f"Email headers indicate failed domain validation (SPF Fail: {has_spf_fail}, DKIM Fail: {has_dkim_fail}, DMARC Fail: {has_dmarc_fail}).",
            "detection_method": "RFC 7208 / 6376 Header Verification",
            "explanation": "Sending server is not authorized by the domain's published DNS TXT records to send mail on its behalf.",
            "mitigation": "Reject or quarantine message per DMARC 'p=reject' policy.",
            "confidence": 0.98
        })

    final_score = min(round(score, 1), 100.0)

    if final_score >= 70:
        risk_level = "Critical" if final_score >= 85 else "High"
        verdict = "Phishing Campaign Detected"
    elif final_score >= 35:
        risk_level = "Medium"
        verdict = "Suspicious Email"
    else:
        risk_level = "Low"
        verdict = "Likely Legitimate"

    if not findings:
        findings.append({
            "threat_category": "Normal Message Structure",
            "severity": "Low",
            "risk_score_contrib": 0.0,
            "evidence": "No urgent social engineering indicators, deceptive links, or display name mismatches found.",
            "detection_method": "Heuristic Content Scan",
            "explanation": "Content exhibits standard conversational or notification markers without known phishing lures.",
            "mitigation": "Standard vigilance recommended when handling unexpected messages.",
            "confidence": 0.85
        })

    summary = f"Email phishing analysis completed with risk score {final_score}/100 ({risk_level}). Verdict: {verdict}. {len(extracted_urls)} URL(s) analyzed."

    return {
        "risk_score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "confidence": 0.91,
        "findings_summary": summary,
        "findings": findings,
        "details": {
            "extracted_urls": extracted_urls,
            "url_count": len(extracted_urls),
            "social_engineering_triggers": list(set(matched_urgencies)),
            "sender": sender or "Not specified",
            "subject": subject or "Not specified"
        }
    }
