import pytest
from app.detectors.url_detector import analyze_url, check_ssrf_risk
from app.detectors.email_detector import analyze_email
from app.detectors.file_detector import analyze_file_data
from app.detectors.privacy_detector import analyze_privacy
from app.detectors.quantum_detector import analyze_quantum_readiness
from app.detectors.identity_detector import analyze_login_event

def test_url_detector_ssrf():
    # Loopback SSRF check
    assert check_ssrf_risk("127.0.0.1") is True
    assert check_ssrf_risk("169.254.169.254") is True
    
    result = analyze_url("http://169.254.169.254/latest/meta-data/")
    assert result["risk_score"] >= 80.0
    assert any("SSRF" in f["threat_category"] for f in result["findings"])

def test_url_detector_homoglyph():
    result = analyze_url("https://paypa1-security-verify.login-portal.com/account")
    assert result["risk_score"] >= 50.0
    assert any("Typosquatting" in f["threat_category"] for f in result["findings"])

def test_email_detector_urgency_and_spoof():
    content = "URGENT: Your account will be suspended within 24 hours. Click here to verify your credentials: https://portal-auth.xyz/login"
    sender = "Microsoft Support <attacker@free-mail.xyz>"
    result = analyze_email(content, sender=sender)
    assert result["risk_score"] >= 50.0
    assert result["verdict"] in ["Phishing Campaign Detected", "Suspicious Email"]
    assert len(result["details"]["extracted_urls"]) == 1

def test_file_detector_double_extension_and_mime():
    fake_exe_content = b"MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00"
    result = analyze_file_data("invoice.pdf.exe", fake_exe_content)
    assert result["risk_score"] >= 80.0
    assert any("Double Extension" in f["threat_category"] for f in result["findings"])

def test_privacy_detector_secret_masking():
    sample_text = "Here is my key: sk-abcdefghijklmnopqrstuvwxyz1234567890 and AWS: AKIAIOSFODNN7EXAMPLE"
    result = analyze_privacy(sample_text)
    assert result["risk_score"] >= 80.0
    assert "sk-•••" in result["details"]["redacted_text"]
    assert "AKIA•••" in result["details"]["redacted_text"]

def test_quantum_readiness_classical_vulnerability():
    result = analyze_quantum_readiness(
        public_key_algo="RSA-2048",
        key_exchange="ECDHE-RSA",
        retention_years=15
    )
    assert result["risk_score"] >= 60.0
    assert any("Shor's Algorithm" in f["evidence"] for f in result["findings"])
    assert any("HNDL" in f["threat_category"] or "Harvest" in f["threat_category"] for f in result["findings"])

def test_identity_impossible_travel():
    prev = [{"location": "New York, USA", "event_type": "success"}]
    result = analyze_login_event(
        user_identifier="analyst@cipherguard.ai",
        event_type="failed",
        ip_address="198.51.100.44",
        user_agent="HeadlessChrome/120.0",
        location="Tokyo, Japan",
        previous_events=prev
    )
    assert result["risk_score"] >= 70.0
    assert any("Impossible Travel" in ind for ind in result["risk_indicators"])
