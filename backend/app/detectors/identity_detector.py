from typing import List, Dict, Any
from datetime import datetime, timezone

def analyze_login_event(
    user_identifier: str,
    event_type: str,
    ip_address: str,
    user_agent: str,
    location: str,
    previous_events: List[Dict[str, Any]] = None
) -> Dict[str, Any]:
    risk_score = 0.0
    risk_indicators = []
    previous_events = previous_events or []
    
    # 1. Check failed login status
    if event_type == "failed":
        risk_score += 35.0
        risk_indicators.append("Failed Authentication Attempt")
        
        # Check consecutive failures in recent history
        recent_fails = sum(1 for e in previous_events if e.get("event_type") == "failed")
        if recent_fails >= 3:
            risk_score += 40.0
            risk_indicators.append(f"Brute Force / Password Spraying Cluster ({recent_fails + 1} sequential failures)")

    # 2. Impossible Travel Check
    if previous_events:
        last_event = previous_events[0]
        last_loc = last_event.get("location", "Unknown")
        if last_loc != "Unknown" and location != "Unknown" and last_loc != location:
            # Different geographic location in consecutive events
            risk_score += 55.0
            risk_indicators.append(f"Impossible Travel Anomaly: Recent activity in {last_loc}, current in {location}")

    # 3. Suspicious / Headless User Agent
    ua_lower = user_agent.lower()
    if any(bot in ua_lower for bot in ["curl", "python", "postman", "go-http", "wget", "headless", "scanner"]):
        risk_score += 45.0
        risk_indicators.append(f"Automated / Headless Client Signature ({user_agent[:30]})")

    # 4. Unknown or Tor/Proxy indicator (simulated based on suspicious IP prefixes or tags)
    if ip_address.startswith("198.51.") or ip_address.startswith("203.0.113.") or "Tor" in location:
        risk_score += 30.0
        risk_indicators.append("Anonymized Proxy / Tor Exit Relay Origin")

    final_score = min(round(risk_score, 1), 100.0)

    return {
        "risk_score": final_score,
        "risk_indicators": risk_indicators,
        "is_suspicious": final_score >= 40.0,
        "recommended_action": "Require MFA Step-Up Challenge" if final_score >= 40.0 else "Log Event Standard"
    }
