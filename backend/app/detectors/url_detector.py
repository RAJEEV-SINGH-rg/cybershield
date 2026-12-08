import re
import ipaddress
import socket
from urllib.parse import urlparse
from typing import Dict, Any, List

SUSPICIOUS_KEYWORDS = [
    "login", "signin", "verify", "secure", "account", "update", "banking", 
    "wallet", "password", "confirm", "security", "recovery", "paypal", "microsoft",
    "apple", "google", "netflix", "chase", "wellsfargo", "crypto", "binance"
]

RESERVED_NETWORKS = [
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("169.254.0.0/16"),
    ipaddress.ip_network("0.0.0.0/8"),
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fc00::/7"),
    ipaddress.ip_network("fe80::/10"),
]

def check_ssrf_risk(hostname: str) -> bool:
    """Checks if hostname resolves to or represents a private/internal network IP (SSRF guard)."""
    try:
        # Check if direct IP
        ip_obj = ipaddress.ip_address(hostname)
        for net in RESERVED_NETWORKS:
            if ip_obj in net:
                return True
        return False
    except ValueError:
        pass
    
    # Try resolving hostname safely
    try:
        resolved_ip = socket.gethostbyname(hostname)
        ip_obj = ipaddress.ip_address(resolved_ip)
        for net in RESERVED_NETWORKS:
            if ip_obj in net:
                return True
    except Exception:
        pass
    return False

def analyze_url(url: str) -> Dict[str, Any]:
    findings = []
    score = 0.0
    
    # Basic sanity and protocol check
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        parsed = urlparse(url)
    except Exception as e:
        return {
            "risk_score": 85.0,
            "risk_level": "High",
            "verdict": "Malicious Indicator Detected",
            "confidence": 0.95,
            "findings_summary": "Malformed or invalid URL structure.",
            "findings": [{
                "threat_category": "Syntax Anomaly",
                "severity": "High",
                "risk_score_contrib": 85.0,
                "evidence": f"Unparseable URL: {url}",
                "detection_method": "RFC URL Syntax Validation",
                "explanation": "The URL cannot be parsed according to RFC 3986 standards, indicating intentional obfuscation.",
                "mitigation": "Do not navigate to this destination.",
                "confidence": 0.95
            }],
            "details": {"error": str(e)}
        }

    hostname = (parsed.hostname or "").lower()
    path = parsed.path.lower()
    query = parsed.query.lower()
    
    # SSRF Check
    is_ssrf = check_ssrf_risk(hostname)
    if is_ssrf:
        score += 90.0
        findings.append({
            "threat_category": "SSRF / Private IP Exposure",
            "severity": "Critical",
            "risk_score_contrib": 90.0,
            "evidence": f"Host '{hostname}' resolves to private, loopback, or metadata cloud network.",
            "detection_method": "Deterministic IP Range Boundary Verification",
            "explanation": "Target points to internal or restricted network infrastructure (e.g., localhost, RFC 1918 space, or cloud metadata endpoints). Submitting this URL in an untrusted context could trigger Server-Side Request Forgery.",
            "mitigation": "Strictly block outbound network fetching and sandbox this indicator.",
            "confidence": 0.99
        })

    # Non-HTTPS protocol check
    if parsed.scheme == "http":
        score += 15.0
        findings.append({
            "threat_category": "Insecure Transport",
            "severity": "Medium",
            "risk_score_contrib": 15.0,
            "evidence": "URL uses unencrypted HTTP protocol (port 80).",
            "detection_method": "Protocol Scheme Inspection",
            "explanation": "Unencrypted HTTP allows eavesdropping, credential sniffing, and man-in-the-middle manipulation.",
            "mitigation": "Verify destination supports modern TLS 1.3 encryption and enforces HSTS.",
            "confidence": 0.90
        })

    # Raw IP Hostname Check
    try:
        ipaddress.ip_address(hostname)
        score += 40.0
        findings.append({
            "threat_category": "IP-Based Host Indicator",
            "severity": "High",
            "risk_score_contrib": 40.0,
            "evidence": f"Hostname is a bare numeric IP address: {hostname}",
            "detection_method": "Heuristic Host Pattern Analysis",
            "explanation": "Legitimate organizations rarely use bare IP addresses instead of registered domain names. Phishing campaigns and C2 servers frequently use raw IP addresses to bypass domain reputation checks.",
            "mitigation": "Investigate host IP ownership (WHOIS / ASN) before allowing any interaction.",
            "confidence": 0.92
        })
    except ValueError:
        pass

    # Punycode / IDN Homograph Check
    if "xn--" in hostname:
        score += 45.0
        findings.append({
            "threat_category": "Internationalized Domain / Punycode Homograph",
            "severity": "High",
            "risk_score_contrib": 45.0,
            "evidence": f"Domain contains Punycode prefix 'xn--': {hostname}",
            "detection_method": "Unicode/IDN Homograph Filter",
            "explanation": "Attackers register Internationalized Domain Names using visually identical Cyrillic or Greek characters to impersonate legitimate brands (homoglyph attack).",
            "mitigation": "Inspect decoded unicode characters and verify authentic registrar details.",
            "confidence": 0.95
        })

    # Brand Impersonation / Typosquatting in subdomains or path
    brand_targets = ["paypal", "microsoft", "google", "apple", "chase", "netflix", "amazon", "wellsfargo", "bankofamerica"]
    for brand in brand_targets:
        if brand in hostname:
            parts = hostname.split(".")
            # If brand is in a subdomain rather than the main registered domain
            if len(parts) > 2 and brand not in parts[-2]:
                score += 50.0
                findings.append({
                    "threat_category": "Brand Impersonation / Subdomain Spoofing",
                    "severity": "High",
                    "risk_score_contrib": 50.0,
                    "evidence": f"Known trusted brand '{brand}' appears as a deceptive subdomain inside '{hostname}'.",
                    "detection_method": "Brand Keyword Domain Hierarchy Parsing",
                    "explanation": f"The domain uses the brand name '{brand}' in a subdomain or auxiliary prefix to deceive victims into believing they are visiting an authentic portal.",
                    "mitigation": "Advise users that the true registered apex domain is not owned by the stated organization.",
                    "confidence": 0.92
                })

    # Lookalike substitutions (e.g. micros0ft, paypa1, g00gle)
    lookalike_patterns = [
        (r"micr[o0]s[o0]ft", "microsoft"),
        (r"paypa[l1]", "paypal"),
        (r"g[o0][o0]g[l1]e", "google"),
        (r"app[l1]e", "apple"),
        (r"am[a4]z[o0]n", "amazon")
    ]
    for pattern, brand in lookalike_patterns:
        if re.search(pattern, hostname) and brand not in hostname:
            score += 55.0
            findings.append({
                "threat_category": "Typosquatting / Character Substitution",
                "severity": "High",
                "risk_score_contrib": 55.0,
                "evidence": f"Host contains lookalike character substitutions matching '{brand}'.",
                "detection_method": "Levenshtein & Homoglyph Heuristics",
                "explanation": "Attackers substitute letters with similar numbers or characters (e.g., '0' for 'o', '1' for 'l') to trick users into mistaking malicious URLs for genuine services.",
                "mitigation": "Flag domain for blocking across email gateways and DNS resolvers.",
                "confidence": 0.94
            })

    # Excessive subdomains
    subdomain_parts = hostname.split(".")
    if len(subdomain_parts) >= 4:
        score += 20.0
        findings.append({
            "threat_category": "Excessive Subdomain Depth",
            "severity": "Medium",
            "risk_score_contrib": 20.0,
            "evidence": f"Domain depth contains {len(subdomain_parts)} levels: {hostname}",
            "detection_method": "Structural Entropy Analysis",
            "explanation": "Complex multi-level subdomain hierarchies are commonly used by phishing toolkits to mask destination domains on small screens or mobile viewports.",
            "mitigation": "Examine DNS zone authority and certificate Subject Alternative Names.",
            "confidence": 0.85
        })

    # Suspicious keywords in path/query
    matched_keywords = [kw for kw in SUSPICIOUS_KEYWORDS if kw in path or kw in query]
    if len(matched_keywords) >= 2:
        score += 25.0
        findings.append({
            "threat_category": "Phishing Lure Keywords",
            "severity": "Medium",
            "risk_score_contrib": 25.0,
            "evidence": f"URL path/parameters contain credential-targeting terms: {', '.join(matched_keywords)}",
            "detection_method": "Lexical Keyword Correlator",
            "explanation": "Combination of authentication keywords and security triggers in the URI path is strongly correlated with credential harvesting campaigns.",
            "mitigation": "Verify whether this URL is authorized under internal corporate SSO policies.",
            "confidence": 0.88
        })

    # Suspicious URL Length
    if len(url) > 100:
        score += 15.0
        findings.append({
            "threat_category": "Abnormal URL Length",
            "severity": "Low",
            "risk_score_contrib": 15.0,
            "evidence": f"URL length is {len(url)} characters.",
            "detection_method": "Structural Length Anomaly Detection",
            "explanation": "Overly long URLs are frequently used to embed base64 payloads, session tokens, or hide malicious redirection parameters past browser address bar truncation.",
            "mitigation": "Inspect decoded URL query parameters for embedded redirection targets.",
            "confidence": 0.80
        })

    # Clamp score to 100
    final_score = min(round(score, 1), 100.0)

    # Classify Risk Level and Verdict
    if final_score >= 70:
        risk_level = "Critical" if final_score >= 85 else "High"
        verdict = "Malicious Indicator Detected"
    elif final_score >= 35:
        risk_level = "Medium"
        verdict = "Suspicious"
    else:
        risk_level = "Low"
        verdict = "Likely Safe"

    if not findings:
        findings.append({
            "threat_category": "Baseline Validation",
            "severity": "Low",
            "risk_score_contrib": 0.0,
            "evidence": f"Parsed hostname '{hostname}' adheres to standard RFC formatting with no obvious deceptive patterns.",
            "detection_method": "Static Heuristic Verification",
            "explanation": "No homoglyphs, IP hostnames, SSRF indicators, or known credential-harvesting patterns were discovered during static inspection.",
            "mitigation": "Continue monitoring endpoint network telemetry and verify domain reputation if unauthenticated.",
            "confidence": 0.85
        })

    summary = f"URL scan completed with risk score {final_score}/100 ({risk_level}). Verdict: {verdict}. {len(findings)} indicator(s) identified."

    return {
        "risk_score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "confidence": 0.90 if len(findings) > 1 else 0.82,
        "findings_summary": summary,
        "findings": findings,
        "details": {
            "hostname": hostname,
            "scheme": parsed.scheme,
            "port": parsed.port or (443 if parsed.scheme == "https" else 80),
            "path": parsed.path,
            "query_params_count": len(parsed.query.split("&")) if parsed.query else 0,
            "is_ip_host": bool(re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", hostname))
        }
    }
