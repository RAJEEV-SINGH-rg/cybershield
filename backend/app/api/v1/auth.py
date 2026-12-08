from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token, get_current_user
from app.models.models import User, Organization, AuditLog
from app.schemas.schemas import UserRegister, UserLogin, UserResponse, TokenResponse
from datetime import datetime, timezone

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
def register(data: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    # Create or find organization
    slug = data.organization_name.lower().replace(" ", "-")[:40]
    org = db.query(Organization).filter(Organization.slug == slug).first()
    if not org:
        org = Organization(name=data.organization_name, slug=slug)
        db.add(org)
        db.flush()

    user = User(
        org_id=org.id,
        email=data.email,
        full_name=data.full_name,
        hashed_password=get_password_hash(data.password),
        role="Security Analyst" # Default role for new users
    )
    db.add(user)
    
    # Audit log
    audit = AuditLog(
        org_id=org.id,
        user_email=data.email,
        action="USER_REGISTRATION",
        resource_type="User",
        details=f"Registered user {data.email} under organization {org.name}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.email, "role": user.role, "org_id": user.org_id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        if user:
            user.failed_login_count += 1
            db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user.failed_login_count = 0
    user.last_login_at = datetime.now(timezone.utc)
    
    # Audit log
    audit = AuditLog(
        org_id=user.org_id,
        user_id=user.id,
        user_email=user.email,
        action="USER_LOGIN_SUCCESS",
        resource_type="Session",
        details=f"Successful authentication for {user.email}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()

    token = create_access_token({"sub": user.email, "role": user.role, "org_id": user.org_id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    audit = AuditLog(
        org_id=current_user.org_id,
        user_id=current_user.id,
        user_email=current_user.email,
        action="USER_LOGOUT",
        resource_type="Session",
        details=f"User {current_user.email} signed out",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    return {"message": "Successfully signed out"}
