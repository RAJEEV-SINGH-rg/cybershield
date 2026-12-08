from typing import Dict, Any, List

ALGORITHM_DATABASE = {
    # Post-Quantum NIST Standardized (FIPS 203, 204, 205)
    "ML-KEM-512": {"type": "KEM", "status": "PQC Standardized", "standard": "FIPS 203", "quantum_safe": True, "risk": "Minimal"},
    "ML-KEM-768": {"type": "KEM", "status": "PQC Standardized", "standard": "FIPS 203", "quantum_safe": True, "risk": "Minimal"},
    "ML-KEM-1024": {"type": "KEM", "status": "PQC Standardized", "standard": "FIPS 203", "quantum_safe": True, "risk": "Minimal"},
    "ML-DSA-44": {"type": "Signature", "status": "PQC Standardized", "standard": "FIPS 204", "quantum_safe": True, "risk": "Minimal"},
    "ML-DSA-65": {"type": "Signature", "status": "PQC Standardized", "standard": "FIPS 204", "quantum_safe": True, "risk": "Minimal"},
    "ML-DSA-87": {"type": "Signature", "status": "PQC Standardized", "standard": "FIPS 204", "quantum_safe": True, "risk": "Minimal"},
    "SLH-DSA-SHA2-128s": {"type": "Signature", "status": "PQC Standardized", "standard": "FIPS 205", "quantum_safe": True, "risk": "Minimal"},
    "SLH-DSA-SHAKE-256s": {"type": "Signature", "status": "PQC Standardized", "standard": "FIPS 205", "quantum_safe": True, "risk": "Minimal"},
    
    # Hybrid Configurations
    "X25519+ML-KEM-768": {"type": "Hybrid KEX", "status": "PQC Hybrid Recommended", "standard": "IETF Draft", "quantum_safe": True, "risk": "Low"},
    "SecP256r1+ML-KEM-768": {"type": "Hybrid KEX", "status": "PQC Hybrid Recommended", "standard": "IETF Draft", "quantum_safe": True, "risk": "Low"},
    
    # Classical Asymmetric (Vulnerable to Shor's Algorithm)
    "RSA-1024": {"type": "Asymmetric", "status": "Deprecated & Broken", "standard": "Legacy", "quantum_safe": False, "risk": "Critical"},
    "RSA-2048": {"type": "Asymmetric", "status": "Vulnerable to CRQC", "standard": "NIST SP 800-56B", "quantum_safe": False, "risk": "High"},
    "RSA-4096": {"type": "Asymmetric", "status": "Vulnerable to CRQC", "standard": "NIST SP 800-56B", "quantum_safe": False, "risk": "High"},
    "ECDSA-P256": {"type": "Signature", "status": "Vulnerable to CRQC", "standard": "FIPS 186-5", "quantum_safe": False, "risk": "High"},
    "ECDSA-P384": {"type": "Signature", "status": "Vulnerable to CRQC", "standard": "FIPS 186-5", "quantum_safe": False, "risk": "High"},
    "Ed25519": {"type": "Signature", "status": "Vulnerable to CRQC", "standard": "RFC 8032", "quantum_safe": False, "risk": "High"},
    "ECDH-X25519": {"type": "Key Exchange", "status": "Vulnerable to CRQC", "standard": "RFC 7748", "quantum_safe": False, "risk": "High"},
    "Diffie-Hellman": {"type": "Key Exchange", "status": "Vulnerable to CRQC", "standard": "Legacy", "quantum_safe": False, "risk": "High"},
    
    # Symmetric (Grover's impact: halves effective key length)
    "AES-128-GCM": {"type": "Symmetric", "status": "Grover Sensitive (64-bit effective)", "standard": "FIPS 197", "quantum_safe": False, "risk": "Medium"},
    "AES-256-GCM": {"type": "Symmetric", "status": "Quantum Resistant (128-bit effective)", "standard": "FIPS 197", "quantum_safe": True, "risk": "Minimal"},
    "ChaCha20-Poly1305": {"type": "Symmetric", "status": "Quantum Resistant (128-bit effective)", "standard": "RFC 8439", "quantum_safe": True, "risk": "Minimal"},
}

def analyze_quantum_readiness(
    cipher_suite: str = "TLS_AES_128_GCM_SHA256",
    public_key_algo: str = "RSA-2048",
    key_exchange: str = "ECDHE-RSA",
    signature_algo: str = "SHA256withRSA",
    tls_version: str = "TLS 1.2",
    retention_years: int = 10,
    config_text: str = None
) -> Dict[str, Any]:
    findings = []
    migration_priority = 0.0
    
    # Parse config text if provided (e.g. nginx or sshd config)
    if config_text:
        config_lower = config_text.lower()
        if "ssl_protocols" in config_lower:
            if "tls1.0" in config_lower or "tls1.1" in config_lower:
                tls_version = "TLS 1.0/1.1 (Deprecated)"
            elif "tls1.3" in config_lower:
                tls_version = "TLS 1.3"
            elif "tls1.2" in config_lower:
                tls_version = "TLS 1.2"
        if "rsa" in config_lower:
            public_key_algo = "RSA-2048"
        if "ml-kem" in config_lower:
            key_exchange = "X25519+ML-KEM-768"

    asset_inventory = []
    
    # 1. Evaluate Public Key / Asymmetric Cryptography
    if "RSA" in public_key_algo or "ECDSA" in public_key_algo or "Ed25519" in public_key_algo:
        migration_priority += 45.0
        findings.append({
            "threat_category": "Quantum Vulnerable Asymmetric Cryptography",
            "severity": "Critical" if "1024" in public_key_algo else "High",
            "risk_score_contrib": 45.0,
            "evidence": f"Public key algorithm '{public_key_algo}' relies on discrete logarithm or integer factorization problems completely soluble via Shor's Algorithm on a Cryptanalytically Relevant Quantum Computer (CRQC).",
            "detection_method": "NIST PQC Standards Compatibility Matrix",
            "explanation": "Once a quantum computer with sufficient logical qubits is realized, all RSA, ECDSA, and classical DH keys can be factored in polynomial time, completely destroying digital signature authenticity and historic confidentiality.",
            "mitigation": "Migrate to NIST FIPS 204 (ML-DSA) or FIPS 205 (SLH-DSA), or establish hybrid certificate chains.",
            "confidence": 0.98
        })
        asset_inventory.append({
            "component": "Authentication & Signatures",
            "algorithm": public_key_algo,
            "quantum_status": "Vulnerable to Shor's Algorithm",
            "target_standard": "FIPS 204 (ML-DSA-65) / FIPS 205 (SLH-DSA)",
            "migration_timeline": "Immediate Planning (2025-2027)"
        })
    elif "ML-DSA" in public_key_algo or "SLH-DSA" in public_key_algo:
        asset_inventory.append({
            "component": "Authentication & Signatures",
            "algorithm": public_key_algo,
            "quantum_status": "PQC Standardized (Quantum-Resistant)",
            "target_standard": "Compliant with NIST PQC",
            "migration_timeline": "Maintenance"
        })

    # 2. Evaluate Key Exchange & Harvest Now, Decrypt Later (HNDL)
    is_pqc_kex = "ML-KEM" in key_exchange
    if not is_pqc_kex:
        hndl_multiplier = min(retention_years / 5.0, 2.0)
        kex_score = 35.0 * hndl_multiplier
        migration_priority += kex_score
        findings.append({
            "threat_category": "Harvest Now, Decrypt Later (HNDL) Exposure",
            "severity": "Critical" if retention_years >= 10 else "High",
            "risk_score_contrib": round(kex_score, 1),
            "evidence": f"Key exchange '{key_exchange}' uses classical ephemeral DH/ECDH with a {retention_years}-year data confidentiality horizon.",
            "detection_method": "Long-Term Confidentiality Threat Horizon Heuristic",
            "explanation": "Adversaries (including nation-state actors) actively store encrypted enterprise traffic passing across public links today. When CRQCs emerge within the next 5-15 years, stored ciphertexts can be decrypted post-facto.",
            "mitigation": "Enable hybrid post-quantum key encapsulation (e.g. X25519Kyber768 or X25519+ML-KEM-768) immediately on all TLS 1.3 edge termination proxies.",
            "confidence": 0.95
        })
        asset_inventory.append({
            "component": "Session Key Exchange",
            "algorithm": key_exchange,
            "quantum_status": "Vulnerable to HNDL Eavesdropping",
            "target_standard": "FIPS 203 (ML-KEM-768) / X25519+ML-KEM-768",
            "migration_timeline": "Priority 1 (Harvest Prevention)"
        })
    else:
        asset_inventory.append({
            "component": "Session Key Exchange",
            "algorithm": key_exchange,
            "quantum_status": "Hybrid PQC Protected",
            "target_standard": "FIPS 203 Standardized",
            "migration_timeline": "Active Protection"
        })

    # 3. Evaluate TLS Version
    if "1.0" in tls_version or "1.1" in tls_version:
        migration_priority += 20.0
        findings.append({
            "threat_category": "Deprecated Transport Protocol",
            "severity": "Critical",
            "risk_score_contrib": 20.0,
            "evidence": f"Configuration utilizes deprecated protocol: {tls_version}",
            "detection_method": "RFC 8996 Deprecation Check",
            "explanation": "TLS 1.0 and 1.1 lack support for modern authenticated encryption and are incapable of negotiating post-quantum cipher suites or hybrid KEM groups.",
            "mitigation": "Mandate TLS 1.3 and disable legacy protocol negotiations.",
            "confidence": 0.99
        })
    elif "1.2" in tls_version:
        migration_priority += 10.0
        findings.append({
            "threat_category": "Legacy TLS 1.2 Protocol Limitation",
            "severity": "Medium",
            "risk_score_contrib": 10.0,
            "evidence": "TLS 1.2 does not natively standardize Post-Quantum Key Encapsulation Mechanisms in major browser clients.",
            "detection_method": "Protocol Capability Audit",
            "explanation": "PQC key exchange extensions (such as ML-KEM) are primarily supported and accelerated under TLS 1.3 handshake semantics.",
            "mitigation": "Upgrade web server and ingress controllers to TLS 1.3 with draft/final hybrid key shares.",
            "confidence": 0.90
        })

    # 4. Evaluate Symmetric Ciphers (Grover's algorithm)
    if "128" in cipher_suite:
        migration_priority += 10.0
        findings.append({
            "threat_category": "Grover's Algorithm Margin Reduction",
            "severity": "Low",
            "risk_score_contrib": 10.0,
            "evidence": f"Cipher suite '{cipher_suite}' utilizes 128-bit symmetric keys.",
            "detection_method": "Quantum Cryptanalytic Complexity Mapping",
            "explanation": "Grover's quantum algorithm offers quadratic speedup against symmetric searches, reducing AES-128 security from 128-bit work factor down to effectively 64-bit security margin.",
            "mitigation": "Transition long-term encrypted vaults to AES-256-GCM or ChaCha20-Poly1305 (which preserves 128-bit quantum security).",
            "confidence": 0.88
        })
        asset_inventory.append({
            "component": "Bulk Symmetric Encryption",
            "algorithm": "AES-128-GCM",
            "quantum_status": "Weakened by Grover's Algorithm",
            "target_standard": "AES-256-GCM (128-bit Quantum Security)",
            "migration_timeline": "Phased Transition"
        })
    else:
        asset_inventory.append({
            "component": "Bulk Symmetric Encryption",
            "algorithm": cipher_suite,
            "quantum_status": "Quantum Resistant (Adequate Margin)",
            "target_standard": "Compliant (AES-256)",
            "migration_timeline": "Maintain"
        })

    final_score = min(round(migration_priority, 1), 100.0)

    if final_score >= 70:
        risk_level = "High"
        verdict = "Urgent PQC Migration Required"
    elif final_score >= 35:
        risk_level = "Medium"
        verdict = "Transitional PQC Roadmap Needed"
    else:
        risk_level = "Low"
        verdict = "Quantum Resilient / Hybrid Enabled"

    migration_roadmap = [
        {"step": 1, "title": "Cryptographic Asset Discovery", "desc": "Scan and inventory all internal certificates, TLS endpoints, SSH keys, and code-signing authorities."},
        {"step": 2, "title": "Data Longevity Audit", "desc": f"Classify stored databases and telemetry with retention requirement > {retention_years} years susceptible to HNDL eavesdropping."},
        {"step": 3, "title": "TLS 1.3 Edge Modernization", "desc": "Deploy TLS 1.3 with X25519+ML-KEM-768 hybrid key exchange at load balancers (e.g. Cloudflare, Envoy, or OpenSSL 3.4+)."},
        {"step": 4, "title": "Digital Signature Replacement", "desc": "Upgrade Root and Intermediate CA hierarchies to support ML-DSA (FIPS 204) or dual-signature x509 certs."},
        {"step": 5, "title": "Symmetric Cipher Reinforcement", "desc": "Standardize all data-at-rest encryption modules on AES-256 to mitigate Grover's algorithmic speedup."},
        {"step": 6, "title": "Third-Party & Vendor Compliance", "desc": "Require post-quantum roadmap commitments from cloud providers, payment gateways, and SaaS vendors."},
        {"step": 7, "title": "Performance & MTU Benchmarking", "desc": "Benchmark network packet fragmentation caused by larger post-quantum public keys and signatures."},
        {"step": 8, "title": "Continuous Cryptographic Agility", "desc": "Maintain automated algorithm configuration to enable rapid algorithmic swapping without code changes."}
    ]

    summary = f"Quantum readiness evaluation completed. Migration Priority Score: {final_score}/100 ({risk_level}). Verdict: {verdict}. {len(findings)} cryptographic modernization finding(s)."

    return {
        "risk_score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "confidence": 0.94,
        "findings_summary": summary,
        "findings": findings,
        "details": {
            "tls_version": tls_version,
            "public_key_algo": public_key_algo,
            "key_exchange": key_exchange,
            "cipher_suite": cipher_suite,
            "retention_years": retention_years,
            "asset_inventory": asset_inventory,
            "migration_roadmap": migration_roadmap,
            "nist_fips_compliance": {
                "FIPS_203_ML_KEM": "Implemented" if "ML-KEM" in key_exchange else "Not Deployed",
                "FIPS_204_ML_DSA": "Implemented" if "ML-DSA" in public_key_algo else "Not Deployed",
                "FIPS_205_SLH_DSA": "Implemented" if "SLH-DSA" in public_key_algo else "Not Deployed"
            }
        }
    }
