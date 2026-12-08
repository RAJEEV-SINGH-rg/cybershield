from datetime import datetime, timezone
import uuid
import json
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
)
from sqlalchemy.orm import relationship
from app.core.database import Base

def gen_uuid() -> str:
    return str(uuid.uuid4())

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class Organization(Base):
    __tablename__ = "organizations"
    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String(120), nullable=False)
    slug = Column(String(120), unique=True, nullable=False)
    created_at = Column(DateTime, default=utc_now)
    
    users = relationship("User", back_populates="organization")
    scans = relationship("Scan", back_populates="organization")

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, ForeignKey("organizations.id"), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="Security Analyst") # User, Security Analyst, Organization Admin
    is_active = Column(Boolean, default=True)
    mfa_enabled = Column(Boolean, default=False)
    failed_login_count = Column(Integer, default=0)
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now)
    
    organization = relationship("Organization", back_populates="users")

class Scan(Base):
    __tablename__ = "scans"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, ForeignKey("organizations.id"), nullable=False, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    scan_type = Column(String(50), nullable=False, index=True) # url, email, file, privacy, quantum
    target = Column(String(500), nullable=False)
    risk_score = Column(Float, default=0.0)
    risk_level = Column(String(50), default="Low") # Low, Medium, High, Critical
    verdict = Column(String(100), default="Likely Safe")
    confidence = Column(Float, default=0.85)
    findings_summary = Column(Text, default="")
    details_json = Column(Text, default="{}")
    created_at = Column(DateTime, default=utc_now, index=True)
    
    organization = relationship("Organization", back_populates="scans")
    findings = relationship("DetectionFinding", back_populates="scan", cascade="all, delete-orphan")

    def get_details(self):
        try:
            return json.loads(self.details_json) if self.details_json else {}
        except Exception:
            return {}

class DetectionFinding(Base):
    __tablename__ = "detection_findings"
    id = Column(String, primary_key=True, default=gen_uuid)
    scan_id = Column(String, ForeignKey("scans.id"), nullable=False, index=True)
    org_id = Column(String, nullable=False, index=True)
    threat_category = Column(String(100), nullable=False)
    severity = Column(String(50), default="Medium") # Low, Medium, High, Critical
    risk_score_contrib = Column(Float, default=10.0)
    evidence = Column(Text, default="")
    detection_method = Column(String(100), default="Rule-based heuristic")
    explanation = Column(Text, default="")
    mitigation = Column(Text, default="")
    confidence = Column(Float, default=0.9)
    status = Column(String(50), default="Open")
    created_at = Column(DateTime, default=utc_now)
    
    scan = relationship("Scan", back_populates="findings")

class ThreatIndicator(Base):
    __tablename__ = "threat_indicators"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    indicator_type = Column(String(50), nullable=False) # ip, domain, url, sha256
    value = Column(String(500), nullable=False, index=True)
    severity = Column(String(50), default="Medium")
    confidence = Column(Float, default=0.85)
    source = Column(String(100), default="Internal Triage / Heuristic")
    notes = Column(Text, default="")
    tags = Column(String(255), default="")
    first_seen = Column(DateTime, default=utc_now)
    last_seen = Column(DateTime, default=utc_now)
    is_blocked = Column(Boolean, default=False)

class LoginEvent(Base):
    __tablename__ = "login_events"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    user_identifier = Column(String(150), nullable=False, index=True)
    event_type = Column(String(50), nullable=False) # success, failed, mfa_prompt
    ip_address = Column(String(100), default="127.0.0.1")
    user_agent = Column(String(300), default="")
    location = Column(String(150), default="Unknown")
    country = Column(String(100), default="Unknown")
    risk_score = Column(Float, default=0.0)
    risk_indicators = Column(Text, default="[]")
    created_at = Column(DateTime, default=utc_now, index=True)

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    severity = Column(String(50), default="Medium") # Low, Medium, High, Critical
    status = Column(String(50), default="New") # New, Investigating, Contained, Resolved, Closed
    threat_category = Column(String(100), default="Suspicious Activity")
    assigned_to = Column(String(150), default="Unassigned")
    evidence_refs = Column(Text, default="[]")
    timeline = Column(Text, default="[]")
    created_at = Column(DateTime, default=utc_now, index=True)
    updated_at = Column(DateTime, default=utc_now)

class IncidentNote(Base):
    __tablename__ = "incident_notes"
    id = Column(String, primary_key=True, default=gen_uuid)
    incident_id = Column(String, ForeignKey("incidents.id"), nullable=False, index=True)
    user_id = Column(String, nullable=True)
    author_name = Column(String(150), default="Security Analyst")
    note = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utc_now)

class AgentInvestigation(Base):
    __tablename__ = "agent_investigations"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    incident_id = Column(String, nullable=True)
    scan_id = Column(String, nullable=True)
    title = Column(String(255), nullable=False)
    status = Column(String(50), default="Completed") # In Progress, Completed, Failed
    summary = Column(Text, default="")
    correlated_indicators = Column(Text, default="[]")
    hypothesis = Column(Text, default="")
    remediation_plan = Column(Text, default="[]")
    timeline = Column(Text, default="[]")
    created_at = Column(DateTime, default=utc_now)

class AgentAction(Base):
    __tablename__ = "agent_actions"
    id = Column(String, primary_key=True, default=gen_uuid)
    investigation_id = Column(String, ForeignKey("agent_investigations.id"), nullable=True)
    org_id = Column(String, nullable=False, index=True)
    action_type = Column(String(100), nullable=False) # block_indicator, lock_account, isolate_ip, revoke_session, add_watchlist
    target = Column(String(255), nullable=False)
    rationale = Column(Text, default="")
    expected_effect = Column(Text, default="")
    rollback_plan = Column(Text, default="")
    requires_approval = Column(Boolean, default=True)
    approval_status = Column(String(50), default="pending") # pending, approved, rejected, executed
    executed_by = Column(String(150), nullable=True)
    result = Column(Text, default="")
    created_at = Column(DateTime, default=utc_now)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    user_id = Column(String, nullable=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(50), default="Info")
    is_read = Column(Boolean, default=False)
    link = Column(String(255), default="/dashboard")
    created_at = Column(DateTime, default=utc_now, index=True)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    user_id = Column(String, nullable=True)
    user_email = Column(String(255), default="system")
    action = Column(String(100), nullable=False)
    resource_type = Column(String(100), nullable=False)
    resource_id = Column(String(150), nullable=True)
    details = Column(Text, default="")
    ip_address = Column(String(100), default="127.0.0.1")
    created_at = Column(DateTime, default=utc_now, index=True)

class IntegrationSetting(Base):
    __tablename__ = "integration_settings"
    id = Column(String, primary_key=True, default=gen_uuid)
    org_id = Column(String, nullable=False, index=True)
    provider_type = Column(String(50), nullable=False) # threat_intel, llm, email, mfa
    provider_name = Column(String(100), nullable=False)
    is_enabled = Column(Boolean, default=False)
    config_masked = Column(Text, default="{}")
    updated_at = Column(DateTime, default=utc_now)
