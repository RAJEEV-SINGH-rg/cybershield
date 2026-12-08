import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "CipherGuard" in data["service"]

def test_dashboard_summary():
    response = client.get("/api/v1/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert "posture_score" in data
    assert "total_scans" in data

def test_url_scan_endpoint():
    response = client.post("/api/v1/scans/url", json={"url": "https://paypa1-security.com"})
    assert response.status_code == 200
    data = response.json()
    assert data["scan_type"] == "url"
    assert "risk_score" in data
    assert len(data["findings"]) >= 1

def test_email_scan_endpoint():
    response = client.post("/api/v1/scans/email", json={
        "content": "Action Required: Account suspended within 24 hours. Verify credentials now: https://suspicious.xyz/verify-login",
        "sender": "Security Admin <admin@suspicious.xyz>",
        "subject": "Urgent Security Notification"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] >= 40.0

def test_privacy_scan_endpoint():
    response = client.post("/api/v1/scans/privacy", json={
        "text": "AWS_KEY=AKIAIOSFODNN7EXAMPLE and secret password='supersecretpassword123'"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] > 50.0

def test_quantum_scan_endpoint():
    response = client.post("/api/v1/scans/quantum", json={
        "public_key_algo": "RSA-2048",
        "key_exchange": "ECDHE-RSA",
        "tls_version": "TLS 1.2"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] > 50.0
    assert "asset_inventory" in data["details"]

def test_agent_investigation_endpoint():
    response = client.post("/api/v1/agent/investigations", json={
        "task_description": "Investigate correlated credential phishing campaign targeting executive users"
    })
    assert response.status_code == 200
    data = response.json()
    assert "hypothesis" in data
    assert len(data["actions"]) >= 1
