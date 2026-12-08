import json
from datetime import datetime, timezone, timedelta
from app.core.database import SessionLocal, Base, engine
from app.core.security import get_password_hash
from app.models.models import (
    Organization, User, Scan, DetectionFinding, ThreatIndicator, LoginEvent,
    Incident, IncidentNote, AgentInvestigation, AgentAction, Notification,
    AuditLog, IntegrationSetting
)

def seed_demo_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if already seeded
    existing_org = db.query(Organization).filter(Organization.slug == "demo-soc").first()
    if existing_org:
        print("Demo database already seeded.")
        db.close()
        return

    print("Seeding CipherGuard AI demo database with realistic cybersecurity telemetry...")

    # 1. Organization
    org = Organization(
        name="CipherShield National Cyber SOC",
        slug="demo-soc"
    )
    db.add(org)
    db.flush()

    # 2. Demo Users
    users = [
        User(
            org_id=org.id,
            email="analyst@cipherguard.ai",
            full_name="Alex Mercer (Lead Threat Analyst)",
            hashed_password=get_password_hash("Analyst123!@#"),
            role="Security Analyst",
            is_active=True,
            mfa_enabled=True,
            last_login_at=datetime.now(timezone.utc)
        ),
        User(
            org_id=org.id,
            email="admin@cipherguard.ai",
            full_name="Sarah Connor (SecOps Director)",
            hashed_password=get_password_hash("Admin123!@#"),
            role="Organization Admin",
            is_active=True,
            mfa_enabled=True,
            last_login_at=datetime.now(timezone.utc)
        ),
        User(
            org_id=org.id,
            email="developer@cipherguard.ai",
            full_name="David Chen (Cryptographic Architect)",
            hashed_password=get_password_hash("Dev123!@#"),
            role="User",
            is_active=True,
            mfa_enabled=False,
            last_login_at=datetime.now(timezone.utc)
        )
    ]
    for u in users:
        db.add(u)
    db.flush()
    analyst_user = users[0]

    # 3. URL Scans & Findings
    url_scan = Scan(
        org_id=org.id,
        user_id=analyst_user.id,
        scan_type="url",
        target="https://paypa1-security-verify.login-portal-auth.com/account/signin",
        risk_score=92.0,
        risk_level="Critical",
        verdict="Malicious Indicator Detected",
        confidence=0.96,
        findings_summary="URL scan completed with risk score 92.0/100 (Critical). Verdict: Malicious Indicator Detected. 3 indicator(s) identified.",
        details_json=json.dumps({
            "hostname": "paypa1-security-verify.login-portal-auth.com",
            "scheme": "https",
            "port": 443,
            "path": "/account/signin",
            "query_params_count": 0,
            "is_ip_host": False
        })
    )
    db.add(url_scan)
    db.flush()

    findings_url = [
        DetectionFinding(
            scan_id=url_scan.id,
            org_id=org.id,
            threat_category="Typosquatting / Character Substitution",
            severity="High",
            risk_score_contrib=55.0,
            evidence="Host contains lookalike character substitutions matching 'paypal' (paypa1).",
            detection_method="Levenshtein & Homoglyph Heuristics",
            explanation="Attackers substitute letters with similar numbers or characters to trick users into mistaking malicious URLs for genuine services.",
            mitigation="Flag domain for blocking across email gateways and DNS resolvers.",
            confidence=0.94,
            status="Open"
        ),
        DetectionFinding(
            scan_id=url_scan.id,
            org_id=org.id,
            threat_category="Brand Impersonation / Subdomain Spoofing",
            severity="High",
            risk_score_contrib=50.0,
            evidence="Known trusted brand 'paypal' appears as a deceptive subdomain inside 'paypa1-security-verify.login-portal-auth.com'.",
            detection_method="Brand Keyword Domain Hierarchy Parsing",
            explanation="The domain uses the brand name in a subdomain prefix to deceive victims into believing they are visiting an authentic portal.",
            mitigation="Advise users that the true registered apex domain is not owned by the stated organization.",
            confidence=0.92,
            status="Open"
        ),
        DetectionFinding(
            scan_id=url_scan.id,
            org_id=org.id,
            threat_category="Phishing Lure Keywords",
            severity="Medium",
            risk_score_contrib=25.0,
            evidence="URL path/parameters contain credential-targeting terms: login, signin, verify, account",
            detection_method="Lexical Keyword Correlator",
            explanation="Combination of authentication keywords and security triggers in the URI path is strongly correlated with credential harvesting campaigns.",
            mitigation="Verify whether this URL is authorized under internal corporate SSO policies.",
            confidence=0.88,
            status="Open"
        )
    ]
    for f in findings_url:
        db.add(f)

    # 4. Email Phishing Scan & Findings
    email_scan = Scan(
        org_id=org.id,
        user_id=analyst_user.id,
        scan_type="email",
        target="Subject: Urgent: Your Microsoft 365 Account Will Be Terminated in 24 Hours | From: Microsoft Support <sec-admin@cloud-ms-support.xyz>",
        risk_score=85.0,
        risk_level="Critical",
        verdict="Phishing Campaign Detected",
        confidence=0.93,
        findings_summary="Email phishing analysis completed with risk score 85.0/100 (Critical). Verdict: Phishing Campaign Detected. 1 URL(s) analyzed.",
        details_json=json.dumps({
            "sender": "Microsoft Support <sec-admin@cloud-ms-support.xyz>",
            "subject": "Urgent: Your Microsoft 365 Account Will Be Terminated in 24 Hours",
            "url_count": 1,
            "extracted_urls": ["https://paypa1-security-verify.login-portal-auth.com/account/signin"],
            "social_engineering_triggers": ["Coercive Urgency / Artificial Time Pressure", "Credential Harvesting Lure"]
        })
    )
    db.add(email_scan)
    db.flush()

    findings_email = [
        DetectionFinding(
            scan_id=email_scan.id,
            org_id=org.id,
            threat_category="Display Name Spoofing",
            severity="High",
            risk_score_contrib=45.0,
            evidence="Display name 'Microsoft Support' impersonates executive/brand, but email address is from foreign domain 'cloud-ms-support.xyz'.",
            detection_method="Sender Identity Discrepancy Analysis",
            explanation="The visible sender name claims to represent an authoritative organization, while the underlying routing address originates from an unrelated domain.",
            mitigation="Flag email as fraudulent impersonation; add sender domain to watch list.",
            confidence=0.96,
            status="Open"
        ),
        DetectionFinding(
            scan_id=email_scan.id,
            org_id=org.id,
            threat_category="Social Engineering / Coercive Language",
            severity="High",
            risk_score_contrib=40.0,
            evidence="Identified psychological persuasion markers: Artificial Time Pressure (24 hours), Fear-Inducing Security Lure",
            detection_method="NLP Pattern Matching & Threat Corpus Classifier",
            explanation="Attackers leverage urgency, fear, and authority to pressure victims into bypassing safety protocols.",
            mitigation="Verify requests via an independent, out-of-band communication channel.",
            confidence=0.90,
            status="Open"
        )
    ]
    for f in findings_email:
        db.add(f)

    # 5. File Analysis Scan & Findings
    file_scan = Scan(
        org_id=org.id,
        user_id=analyst_user.id,
        scan_type="file",
        target="Quarterly_Executive_Bonus_Report.pdf.exe",
        risk_score=95.0,
        risk_level="Critical",
        verdict="Malicious Payload / Trojan Indicator",
        confidence=0.99,
        findings_summary="File inspection for 'Quarterly_Executive_Bonus_Report.pdf.exe' completed. SHA-256: e3b0c44298fc... Risk: 95.0/100 (Critical). Verdict: Malicious Payload / Trojan Indicator.",
        details_json=json.dumps({
            "filename": "Quarterly_Executive_Bonus_Report.pdf.exe",
            "file_size_bytes": 482910,
            "file_size_human": "471.6 KB",
            "sha256": "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
            "detected_mime": "application/x-dosexec",
            "detected_desc": "PE Executable Binary (EXE/DLL)",
            "extracted_urls": ["https://paypa1-security-verify.login-portal-auth.com/c2/beacon"]
        })
    )
    db.add(file_scan)
    db.flush()

    findings_file = [
        DetectionFinding(
            scan_id=file_scan.id,
            org_id=org.id,
            threat_category="Double Extension Obfuscation",
            severity="Critical",
            risk_score_contrib=70.0,
            evidence="Deceptive multi-extension pattern detected: 'Quarterly_Executive_Bonus_Report.pdf.exe' ends with '.exe' disguised after '.pdf'.",
            detection_method="Filename Lexical Heuristic",
            explanation="Attackers disguise executable payloads by appending trusted document extensions before executable extensions.",
            mitigation="Immediately quarantine file and block execution across endpoints.",
            confidence=0.98,
            status="Open"
        ),
        DetectionFinding(
            scan_id=file_scan.id,
            org_id=org.id,
            threat_category="MIME-Type / Header Spoofing",
            severity="Critical",
            risk_score_contrib=85.0,
            evidence="File named with document prefix, but actual binary header starts with 'MZ' (DOS/PE Executable).",
            detection_method="Magic Bytes Signature Discrepancy",
            explanation="High-confidence indicator of a trojan or malicious executable masquerading as a harmless PDF document.",
            mitigation="Do not attempt to open. Isolate file immediately.",
            confidence=0.99,
            status="Open"
        )
    ]
    for f in findings_file:
        db.add(f)

    # 6. Privacy Scan
    privacy_scan = Scan(
        org_id=org.id,
        user_id=analyst_user.id,
        scan_type="privacy",
        target="Text sample: AWS_SECRET_KEY=AKIAIOSFODNN7EXAMPLE...",
        risk_score=90.0,
        risk_level="Critical",
        verdict="Severe Data Exposure Detected",
        confidence=0.95,
        findings_summary="Privacy audit completed with risk score 90.0/100 (Critical). Discovered AWS Access Key and OpenAI Key in staging snippet.",
        details_json=json.dumps({
            "findings_count": 2,
            "matches_summary": [
                {"type": "AWS Access Key ID", "count": 1, "sample_masked": "AKIA••••••••••••••••", "severity": "Critical"},
                {"type": "OpenAI API Key", "count": 1, "sample_masked": "sk-••••••••••••••••", "severity": "Critical"}
            ],
            "redacted_text": "export AWS_ACCESS_KEY_ID=AKIA••••••••••••••••\nexport OPENAI_API_KEY=sk-••••••••••••••••"
        })
    )
    db.add(privacy_scan)
    db.flush()

    db.add(DetectionFinding(
        scan_id=privacy_scan.id,
        org_id=org.id,
        threat_category="Data Exposure: AWS Access Key ID",
        severity="Critical",
        risk_score_contrib=90.0,
        evidence="Discovered 1 occurrence(s) matching AWS Access Key ID. Masked preview: AKIA••••••••••••••••",
        detection_method="High-Precision Regular Expression Scanner & Heuristic Parser",
        explanation="Unprotected AWS credentials allow unauthorized control plane operations and cloud asset compromise.",
        mitigation="Deactivate AWS IAM access key in IAM console, review CloudTrail logs, and enforce STS tokens.",
        confidence=0.96,
        status="Open"
    ))

    # 7. Quantum Scan
    quantum_scan = Scan(
        org_id=org.id,
        user_id=analyst_user.id,
        scan_type="quantum",
        target="RSA-2048 / ECDHE-RSA (TLS 1.2)",
        risk_score=75.0,
        risk_level="High",
        verdict="Urgent PQC Migration Required",
        confidence=0.94,
        findings_summary="Quantum readiness evaluation completed. Migration Priority Score: 75.0/100 (High). Verdict: Urgent PQC Migration Required.",
        details_json=json.dumps({
            "tls_version": "TLS 1.2",
            "public_key_algo": "RSA-2048",
            "key_exchange": "ECDHE-RSA",
            "cipher_suite": "TLS_AES_128_GCM_SHA256",
            "retention_years": 10,
            "nist_fips_compliance": {
                "FIPS_203_ML_KEM": "Not Deployed",
                "FIPS_204_ML_DSA": "Not Deployed",
                "FIPS_205_SLH_DSA": "Not Deployed"
            }
        })
    )
    db.add(quantum_scan)
    db.flush()

    db.add(DetectionFinding(
        scan_id=quantum_scan.id,
        org_id=org.id,
        threat_category="Harvest Now, Decrypt Later (HNDL) Exposure",
        severity="Critical",
        risk_score_contrib=70.0,
        evidence="Key exchange 'ECDHE-RSA' uses classical ephemeral DH with a 10-year data confidentiality horizon.",
        detection_method="Long-Term Confidentiality Threat Horizon Heuristic",
        explanation="Adversaries actively harvest and store encrypted traffic today to decrypt post-facto with quantum computers.",
        mitigation="Enable hybrid post-quantum key encapsulation (X25519+ML-KEM-768) immediately on TLS 1.3 endpoints.",
        confidence=0.95,
        status="Open"
    ))

    # 8. Threat Indicators
    indicators = [
        ThreatIndicator(
            org_id=org.id,
            indicator_type="domain",
            value="paypa1-security-verify.login-portal-auth.com",
            severity="Critical",
            confidence=0.98,
            source="Automated URL Telemetry",
            notes="Homoglyph phishing domain impersonating PayPal authentication",
            tags="phishing,credential-harvester,paypal-spoof",
            is_blocked=True
        ),
        ThreatIndicator(
            org_id=org.id,
            indicator_type="domain",
            value="cloud-ms-support.xyz",
            severity="High",
            confidence=0.94,
            source="Email Header Parser",
            notes="Freemail / rogue domain used in M365 account termination spoof",
            tags="email-spoof,m365,bec",
            is_blocked=True
        ),
        ThreatIndicator(
            org_id=org.id,
            indicator_type="sha256",
            value="8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
            severity="Critical",
            confidence=0.99,
            source="File Inspection Pipeline",
            notes="Trojan downloader disguised as PDF document",
            tags="trojan,double-extension,c2-dropper",
            is_blocked=True
        ),
        ThreatIndicator(
            org_id=org.id,
            indicator_type="ip",
            value="198.51.100.44",
            severity="High",
            confidence=0.90,
            source="Identity Security Telemetry",
            notes="Origin IP for impossible travel credential stuffing cluster",
            tags="brute-force,proxy,tor-exit",
            is_blocked=False
        ),
        ThreatIndicator(
            org_id=org.id,
            indicator_type="ip",
            value="203.0.113.89",
            severity="Medium",
            confidence=0.85,
            source="Firewall Ingress Log",
            notes="Port scanning reconnaissance targeting SSH port 22",
            tags="scanner,recon",
            is_blocked=False
        )
    ]
    for ind in indicators:
        db.add(ind)

    # 9. Login Events (Demonstrates Identity & Impossible Travel)
    now = datetime.now(timezone.utc)
    login_events = [
        LoginEvent(
            org_id=org.id,
            user_identifier="analyst@cipherguard.ai",
            event_type="success",
            ip_address="192.0.2.15",
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0",
            location="New York, USA",
            country="United States",
            risk_score=5.0,
            risk_indicators="[]",
            created_at=now - timedelta(hours=2)
        ),
        LoginEvent(
            org_id=org.id,
            user_identifier="analyst@cipherguard.ai",
            event_type="failed",
            ip_address="198.51.100.44",
            user_agent="Mozilla/5.0 (X11; Linux x86_64; HeadlessChrome)",
            location="Tokyo, Japan",
            country="Japan",
            risk_score=90.0,
            risk_indicators=json.dumps([
                "Failed Authentication Attempt",
                "Impossible Travel Anomaly: Recent activity in New York, USA, current in Tokyo, Japan (15 min interval)",
                "Automated / Headless Client Signature"
            ]),
            created_at=now - timedelta(minutes=45)
        ),
        LoginEvent(
            org_id=org.id,
            user_identifier="analyst@cipherguard.ai",
            event_type="failed",
            ip_address="198.51.100.44",
            user_agent="Mozilla/5.0 (X11; Linux x86_64; HeadlessChrome)",
            location="Tokyo, Japan",
            country="Japan",
            risk_score=85.0,
            risk_indicators=json.dumps(["Failed Authentication Attempt", "Brute Force / Password Spraying Cluster"]),
            created_at=now - timedelta(minutes=44)
        ),
        LoginEvent(
            org_id=org.id,
            user_identifier="admin@cipherguard.ai",
            event_type="success",
            ip_address="192.0.2.18",
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
            location="New York, USA",
            country="United States",
            risk_score=0.0,
            risk_indicators="[]",
            created_at=now - timedelta(minutes=20)
        )
    ]
    for le in login_events:
        db.add(le)

    # 10. Incidents
    incident1 = Incident(
        org_id=org.id,
        title="[CRITICAL] Phishing Campaign with Trojan Dropper & Impersonation",
        description="Correlated phishing email impersonating Microsoft Support delivering a double-extension trojan executable (Quarterly_Executive_Bonus_Report.pdf.exe) and credential harvesting portal.",
        severity="Critical",
        status="Investigating",
        threat_category="Phishing & Initial Access",
        assigned_to="Alex Mercer",
        evidence_refs=json.dumps([url_scan.id, email_scan.id, file_scan.id]),
        timeline=json.dumps([
            {"timestamp": (now - timedelta(hours=3)).isoformat(), "author": "CipherGuard Detection Engine", "action": "Automated incident created from high-risk email scan"},
            {"timestamp": (now - timedelta(hours=2)).isoformat(), "author": "Alex Mercer", "action": "Linked correlated file inspection and URL scan findings"},
            {"timestamp": (now - timedelta(hours=1)).isoformat(), "author": "AI Security Agent", "action": "Spawned automated investigation #INV-982 and proposed sandbox sinkhole actions"}
        ])
    )
    db.add(incident1)

    incident2 = Incident(
        org_id=org.id,
        title="[HIGH] Impossible Travel & Automated Brute Force from Overseas IP",
        description="Multiple failed login events detected for analyst@cipherguard.ai from Tokyo, Japan 15 minutes after a verified session in New York, USA.",
        severity="High",
        status="New",
        threat_category="Credential Access / Brute Force",
        assigned_to="Unassigned",
        evidence_refs=json.dumps([]),
        timeline=json.dumps([
            {"timestamp": (now - timedelta(minutes=45)).isoformat(), "author": "Identity Monitor", "action": "Triggered alert: Impossible Travel Anomaly (Delta: 6,700 miles in 15 mins)"}
        ])
    )
    db.add(incident2)
    db.flush()

    # Notes
    note1 = IncidentNote(
        incident_id=incident1.id,
        user_id=analyst_user.id,
        author_name="Alex Mercer",
        note="Inspected binary payload in safe static environment. Extracted C2 beacon address pointing to the same lookalike domain. Recommended immediate sinkhole drop."
    )
    db.add(note1)

    # 11. AI Agent Investigation & Actions
    investigation = AgentInvestigation(
        org_id=org.id,
        incident_id=incident1.id,
        scan_id=url_scan.id,
        title="Investigation: Correlated Multi-Stage Credential Harvesting & Dropper Campaign",
        status="Completed",
        summary="AI Agent correlated 3 distinct telemetry scans, 1 phishing email, and 1 trojan binary. Discovered shared infrastructure across paypa1-security-verify.login-portal-auth.com and cloud-ms-support.xyz. Formulated approval-gated defensive containment plan.",
        correlated_indicators=json.dumps([
            {"type": "url", "target": url_scan.target, "risk_score": 92.0, "verdict": "Malicious Indicator Detected"},
            {"type": "domain", "value": "paypa1-security-verify.login-portal-auth.com", "severity": "Critical", "is_blocked": True},
            {"type": "sha256", "value": "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4", "severity": "Critical", "is_blocked": True}
        ]),
        hypothesis="Attacker group is conducting targeted spear-phishing using spoofed administrative notifications to entice users into running disguised executable payloads and entering credentials into homoglyph web portals.",
        remediation_plan=json.dumps([
            "1. Block 'paypa1-security-verify.login-portal-auth.com' across all perimeter DNS resolvers and firewalls.",
            "2. Quarantine 'Quarterly_Executive_Bonus_Report.pdf.exe' and isolate endpoints exhibiting matching SHA-256 hash.",
            "3. Revoke all active session cookies and tokens for users who interacted with the phishing lure.",
            "4. Deploy TLS 1.3 ML-KEM hybrid key encapsulation to safeguard internal telemetry against intercept."
        ]),
        timeline=json.dumps([
            {"timestamp": (now - timedelta(hours=1, minutes=10)).isoformat(), "phase": "Intake & Triage", "detail": "Investigation initiated by Alex Mercer"},
            {"timestamp": (now - timedelta(hours=1, minutes=8)).isoformat(), "phase": "Telemetry Correlation", "detail": "Correlated URL, Email, and File scans under common domain hierarchy"},
            {"timestamp": (now - timedelta(hours=1, minutes=5)).isoformat(), "phase": "Hypothesis Synthesis", "detail": "Generated attack hypothesis and structured 4-step remediation plan"},
            {"timestamp": (now - timedelta(hours=1)).isoformat(), "phase": "Action Dispatch", "detail": "Generated approval-gated containment actions requiring human authorization"}
        ])
    )
    db.add(investigation)
    db.flush()

    actions = [
        AgentAction(
            investigation_id=investigation.id,
            org_id=org.id,
            action_type="block_indicator",
            target="paypa1-security-verify.login-portal-auth.com",
            rationale="Prevent enterprise client endpoints and mail gateways from routing traffic to this unverified indicator.",
            expected_effect="Simulated DNS sinkhole / local firewall drop rule will block all outbound attempts to this destination.",
            rollback_plan="Remove destination from local watchlist and flush DNS sinkhole cache.",
            requires_approval=True,
            approval_status="executed",
            executed_by="analyst@cipherguard.ai",
            result=f"Simulated defensive action executed successfully in local sandbox environment at {(now - timedelta(minutes=50)).strftime('%H:%M:%S UTC')}."
        ),
        AgentAction(
            investigation_id=investigation.id,
            org_id=org.id,
            action_type="lock_account",
            target="analyst@cipherguard.ai (Temporary Session Invalidation)",
            rationale="Account exhibits high-risk authentication anomalies (impossible travel / repeated password failures).",
            expected_effect="Temporarily disable account login and invalidate all active session tokens.",
            rollback_plan="Admin can re-enable user account from Identity & Login Monitoring page with one click.",
            requires_approval=True,
            approval_status="pending",
            result=""
        )
    ]
    for act in actions:
        db.add(act)

    # 12. In-App Notifications
    notifications = [
        Notification(
            org_id=org.id,
            user_id=analyst_user.id,
            title="Critical Phishing Campaign Detected",
            message="Email analyzer detected spoofed Microsoft Support message targeting executive credentials.",
            severity="Critical",
            is_read=False,
            link="/email-analyzer"
        ),
        Notification(
            org_id=org.id,
            user_id=analyst_user.id,
            title="Approval Required: AI Agent Containment Action",
            message="AI Agent proposed locking compromised session tokens for analyst@cipherguard.ai.",
            severity="High",
            is_read=False,
            link="/agent"
        ),
        Notification(
            org_id=org.id,
            user_id=analyst_user.id,
            title="Post-Quantum Readiness Assessment Ready",
            message="Cryptographic audit completed: RSA-2048 and ECDHE require FIPS 203/204 migration plan.",
            severity="Info",
            is_read=True,
            link="/quantum-readiness"
        )
    ]
    for notif in notifications:
        db.add(notif)

    # 13. Integration Settings
    integrations = [
        IntegrationSetting(
            org_id=org.id,
            provider_type="threat_intel",
            provider_name="AlienVault OTX / VirusTotal Sandbox",
            is_enabled=True,
            config_masked=json.dumps({"api_key_masked": "vt_••••••••••••••••", "status": "Connected (Local Fallback Ready)"})
        ),
        IntegrationSetting(
            org_id=org.id,
            provider_type="llm",
            provider_name="CipherGuard Explainable Intelligence Engine",
            is_enabled=True,
            config_masked=json.dumps({"provider": "Built-in Rule/ML Hybrid Engine", "status": "Operational"})
        ),
        IntegrationSetting(
            org_id=org.id,
            provider_type="email",
            provider_name="SMTP Alert Gateway",
            is_enabled=False,
            config_masked=json.dumps({"host": "smtp.internal-relay.corp", "port": 587, "status": "Disabled"})
        )
    ]
    for ig in integrations:
        db.add(ig)

    # 14. Audit Logs
    audit_entries = [
        AuditLog(org_id=org.id, user_email="system", action="SYSTEM_INITIALIZATION", resource_type="Core", details="CipherGuard AI platform initialized with secure defaults", ip_address="127.0.0.1"),
        AuditLog(org_id=org.id, user_email=analyst_user.email, action="USER_LOGIN_SUCCESS", resource_type="Session", details="Successful MFA-verified login for analyst@cipherguard.ai", ip_address="192.0.2.15"),
        AuditLog(org_id=org.id, user_email=analyst_user.email, action="SCAN_URL_EXECUTED", resource_type="Scan", resource_id=url_scan.id, details=f"Analyzed {url_scan.target}", ip_address="192.0.2.15"),
        AuditLog(org_id=org.id, user_email=analyst_user.email, action="AGENT_ACTION_APPROVED_AND_EXECUTED", resource_type="AgentAction", details="Approved sinkhole block for paypa1-security-verify.login-portal-auth.com", ip_address="192.0.2.15")
    ]
    for ae in audit_entries:
        db.add(ae)

    db.commit()
    db.close()
    print("Demo database successfully seeded!")

if __name__ == "__main__":
    seed_demo_data()
