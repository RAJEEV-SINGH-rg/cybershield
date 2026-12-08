from datetime import datetime, timedelta, timezone
from typing import Optional, Any
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db

hasher = PasswordHasher()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return hasher.verify(hashed_password, plain_password)
    except (VerifyMismatchError, Exception):
        return False

def get_password_hash(password: str) -> str:
    return hasher.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None

def get_current_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    from app.models.models import User, Organization
    
    if token:
        payload = decode_token(token)
        if payload and payload.get("sub"):
            user = db.query(User).filter(User.email == payload.get("sub")).first()
            if user and user.is_active:
                return user

    # Fallback in demo mode
    if settings.DEMO_MODE:
        demo_user = db.query(User).filter(User.email == "analyst@cipherguard.ai").first()
        if not demo_user:
            demo_org = db.query(Organization).first()
            if not demo_org:
                demo_org = Organization(name="CipherShield SOC", slug="demo-soc")
                db.add(demo_org)
                db.flush()
            demo_user = User(
                org_id=demo_org.id,
                email="analyst@cipherguard.ai",
                full_name="Alex Mercer (Lead Threat Analyst)",
                hashed_password=get_password_hash("Analyst123!@#"),
                role="Security Analyst",
                is_active=True
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
        return demo_user

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication credentials were not provided",
        headers={"WWW-Authenticate": "Bearer"},
    )

def require_role(allowed_roles: list[str]):
    def role_checker(current_user = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted. Requires role in: {', '.join(allowed_roles)}"
            )
        return current_user
    return role_checker
