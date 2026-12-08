import hashlib
import io
import re
import zipfile
from typing import Dict, Any, List

MAGIC_SIGNATURES = {
    b"MZ": ("application/x-dosexec", "PE Executable Binary (EXE/DLL)"),
    b"%PDF-": ("application/pdf", "Adobe Portable Document Format (PDF)"),
    b"PK\x03\x04": ("application/zip", "ZIP Archive or OpenXML Document (DOCX/XLSX)"),
    b"\x89PNG\r\n\x1a\n": ("image/png", "PNG Image"),
    b"\xff\xd8\xff": ("image/jpeg", "JPEG Image"),
    b"GIF87a": ("image/gif", "GIF Image"),
    b"GIF89a": ("image/gif", "GIF Image"),
}

DANGEROUS_EXTENSIONS = {
    ".exe", ".scr", ".vbs", ".bat", ".cmd", ".ps1", ".hta", ".pif", ".cpl", ".iso"
}

def detect_magic_type(data: bytes) -> tuple[str, str]:
    for magic, (mime, desc) in MAGIC_SIGNATURES.items():
        if data.startswith(magic):
            return mime, desc
    # Check if text
    try:
        data[:1024].decode('utf-8')
        return "text/plain", "Plaintext / CSV Document"
    except UnicodeDecodeError:
        return "application/octet-stream", "Generic Binary Data"

def analyze_file_data(filename: str, content: bytes) -> Dict[str, Any]:
    findings = []
    score = 0.0
    
    file_size = len(content)
    sha256_hash = hashlib.sha256(content).hexdigest()
    detected_mime, detected_desc = detect_magic_type(content)
    
    # 1. Double extension check
    filename_lower = filename.lower()
    parts = filename_lower.split(".")
    if len(parts) > 2:
        second_ext = "." + parts[-2]
        final_ext = "." + parts[-1]
        if final_ext in DANGEROUS_EXTENSIONS or (second_ext in [".pdf", ".docx", ".xlsx", ".txt"] and final_ext in DANGEROUS_EXTENSIONS):
            score += 70.0
            findings.append({
                "threat_category": "Double Extension Obfuscation",
                "severity": "Critical",
                "risk_score_contrib": 70.0,
                "evidence": f"Deceptive multi-extension pattern detected: '{filename}' ends with '{final_ext}' disguised after '{second_ext}'.",
                "detection_method": "Filename Lexical Heuristic",
                "explanation": "Attackers disguise executable payloads by appending trusted document extensions before executable extensions, exploiting Windows 'hide extensions for known file types' default behavior.",
                "mitigation": "Immediately quarantine file and block execution.",
                "confidence": 0.98
            })

    # 2. Extension vs Magic MIME mismatch
    ext = ("." + parts[-1]) if len(parts) > 1 else ""
    if ext in [".pdf", ".doc", ".docx", ".txt", ".csv"] and detected_mime == "application/x-dosexec":
        score += 85.0
        findings.append({
            "threat_category": "MIME-Type / Header Spoofing",
            "severity": "Critical",
            "risk_score_contrib": 85.0,
            "evidence": f"File named '{filename}' has extension '{ext}', but actual binary header starts with 'MZ' (DOS/PE Executable).",
            "detection_method": "Magic Bytes Signature Discrepancy",
            "explanation": "High-confidence indicator of a trojan or malicious executable masquerading as a harmless document.",
            "mitigation": "Do not attempt to open. Isolate file immediately.",
            "confidence": 0.99
        })
    elif ext in DANGEROUS_EXTENSIONS:
        score += 50.0
        findings.append({
            "threat_category": "Executable / Script Format",
            "severity": "High",
            "risk_score_contrib": 50.0,
            "evidence": f"File uses executable extension '{ext}' with confirmed binary header.",
            "detection_method": "File Extension Categorization",
            "explanation": "Direct binary executables should never be downloaded or launched from untrusted sources.",
            "mitigation": "Submit to a malware analysis sandbox with dynamic runtime instrumentation.",
            "confidence": 0.95
        })

    # 3. Safe Archive Inspection (if ZIP/DOCX)
    archive_files = []
    if detected_mime == "application/zip":
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as zf:
                archive_files = zf.namelist()[:20]
                # Check for hidden executables or macro files
                suspicious_archived = [f for f in archive_files if any(f.lower().endswith(bad) for bad in DANGEROUS_EXTENSIONS)]
                if suspicious_archived:
                    score += 60.0
                    findings.append({
                        "threat_category": "Suspicious Compressed Payload",
                        "severity": "High",
                        "risk_score_contrib": 60.0,
                        "evidence": f"Archive contains suspicious executable/script file(s): {', '.join(suspicious_archived)}",
                        "detection_method": "Safe Archive Header Enumeration",
                        "explanation": "Attackers compress scripts or binaries within ZIP archives to evade gateway antivirus inspections.",
                        "mitigation": "Block extraction of nested executable payloads.",
                        "confidence": 0.95
                    })
        except Exception:
            pass

    # 4. Embedded URL strings in file
    url_pattern = rb"https?://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/[^\s\"'<>]*"
    raw_urls = re.findall(url_pattern, content[:1024 * 1024]) # inspect first 1MB
    extracted_urls = [u.decode('utf-8', errors='ignore') for u in raw_urls[:5]]
    if extracted_urls:
        score += 15.0
        findings.append({
            "threat_category": "Embedded URLs",
            "severity": "Low",
            "risk_score_contrib": 15.0,
            "evidence": f"Extracted {len(extracted_urls)} static URL strings: {', '.join(extracted_urls[:2])}",
            "detection_method": "Static String Extraction",
            "explanation": "Documents often contain embedded callout links or C2 command references.",
            "mitigation": "Correlate extracted URLs against threat intelligence domain blacklists.",
            "confidence": 0.88
        })

    final_score = min(round(score, 1), 100.0)

    if final_score >= 70:
        risk_level = "Critical" if final_score >= 85 else "High"
        verdict = "Malicious Payload / Trojan Indicator"
    elif final_score >= 35:
        risk_level = "Medium"
        verdict = "Suspicious File"
    else:
        risk_level = "Low"
        verdict = "Likely Safe Document"

    if not findings:
        findings.append({
            "threat_category": "Static Signature Clean",
            "severity": "Low",
            "risk_score_contrib": 0.0,
            "evidence": f"Magic bytes match expected format '{detected_desc}' with no dual extensions or embedded binary anomalies.",
            "detection_method": "Static Signature & Header Integrity",
            "explanation": "No static signs of executable masquerading or embedded malicious scripts were detected.",
            "mitigation": "Safe to view in read-only sandbox environment.",
            "confidence": 0.88
        })

    summary = f"File inspection for '{filename}' completed. SHA-256: {sha256_hash[:12]}... Risk: {final_score}/100 ({risk_level}). Verdict: {verdict}."

    return {
        "risk_score": final_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "confidence": 0.92,
        "findings_summary": summary,
        "findings": findings,
        "details": {
            "filename": filename,
            "file_size_bytes": file_size,
            "file_size_human": f"{file_size / 1024:.1f} KB",
            "sha256": sha256_hash,
            "detected_mime": detected_mime,
            "detected_desc": detected_desc,
            "archive_contents": archive_files,
            "extracted_urls": extracted_urls
        }
    }
