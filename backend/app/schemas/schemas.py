from typing import Optional, List, Any, Dict
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

# Auth Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str
    organization_name: Optional[str] = "Demo Cyber Organization"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    org_id: str
    mfa_enabled: bool
    created_at: datetime
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Scan Inputs
class URLScanRequest(BaseModel):
    url: str

class EmailScanRequest(BaseModel):
    content: str
    sender: Optional[str] = None
    subject: Optional[str] = None

class PrivacyScanRequest(BaseModel):
    text: str

class QuantumScanRequest(BaseModel):
    cipher_suite: Optional[str] = "TLS_AES_128_GCM_SHA256"
    public_key_algo: Optional[str] = "RSA-2048"
    key_exchange: Optional[str] = "ECDHE-RSA"
    signature_algo: Optional[str] = "SHA256withRSA"
    tls_version: Optional[str] = "TLS 1.2"
    retention_years: Optional[int] = 10
    config_text: Optional[str] = None

# Scan Results & Findings
class FindingResponse(BaseModel):
    id: str
    threat_category: str
    severity: str
    risk_score_contrib: float
    evidence: str
    detection_method: str
    explanation: str
    mitigation: str
    confidence: float
    status: str
    class Config:
        from_attributes = True

class ScanResponse(BaseModel):
    id: str
    scan_type: str
    target: str
    risk_score: float
    risk_level: str
    verdict: str
    confidence: float
    findings_summary: str
    details: Optional[Dict[str, Any]] = None
    findings: List[FindingResponse] = []
    created_at: datetime
    class Config:
        from_attributes = True

# Threat Indicator Schemas
class IndicatorCreate(BaseModel):
    indicator_type: str # ip, domain, url, sha256
    value: str
    severity: str = "Medium"
    confidence: float = 0.85
    notes: Optional[str] = ""
    tags: Optional[str] = ""

class IndicatorResponse(BaseModel):
    id: str
    indicator_type: str
    value: str
    severity: str
    confidence: float
    source: str
    notes: str
    tags: str
    first_seen: datetime
    last_seen: datetime
    is_blocked: bool
    class Config:
        from_attributes = True

# Login Event Schemas
class LoginEventResponse(BaseModel):
    id: str
    user_identifier: str
    event_type: str
    ip_address: str
    user_agent: str
    location: str
    country: str
    risk_score: float
    risk_indicators: str
    created_at: datetime
    class Config:
        from_attributes = True

# Incident Schemas
class IncidentCreate(BaseModel):
    title: str
    description: str
    severity: str = "Medium"
    threat_category: str = "Suspicious Activity"
    evidence_refs: Optional[List[str]] = []

class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    assigned_to: Optional[str] = None

class IncidentNoteCreate(BaseModel):
    note: str

class IncidentNoteResponse(BaseModel):
    id: str
    incident_id: str
    author_name: str
    note: str
    created_at: datetime
    class Config:
        from_attributes = True

class IncidentResponse(BaseModel):
    id: str
    title: str
    description: str
    severity: str
    status: str
    threat_category: str
    assigned_to: str
    evidence_refs: str
    timeline: str
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True

# Agent Schemas
class AgentInvestigationRequest(BaseModel):
    incident_id: Optional[str] = None
    scan_id: Optional[str] = None
    task_description: str

class AgentActionResponse(BaseModel):
    id: str
    investigation_id: Optional[str]
    action_type: str
    target: str
    rationale: str
    expected_effect: str
    rollback_plan: str
    requires_approval: bool
    approval_status: str
    result: str
    created_at: datetime
    class Config:
        from_attributes = True

class AgentInvestigationResponse(BaseModel):
    id: str
    title: str
    status: str
    summary: str
    correlated_indicators: str
    hypothesis: str
    remediation_plan: str
    timeline: str
    actions: List[AgentActionResponse] = []
    created_at: datetime
    class Config:
        from_attributes = True

# Audit & Notifications
class NotificationResponse(BaseModel):
    id: str
    title: str
    message: str
    severity: str
    is_read: bool
    link: str
    created_at: datetime
    class Config:
        from_attributes = True

class AuditLogResponse(BaseModel):
    id: str
    user_email: str
    action: str
    resource_type: str
    resource_id: Optional[str]
    details: str
    ip_address: str
    created_at: datetime
    class Config:
        from_attributes = True

# Integration Schemas
class IntegrationSettingUpdate(BaseModel):
    provider_type: str
    provider_name: str
    is_enabled: bool
    api_key: Optional[str] = None

class IntegrationSettingResponse(BaseModel):
    id: str
    provider_type: str
    provider_name: str
    is_enabled: bool
    config_masked: str
    updated_at: datetime
    class Config:
        from_attributes = True
