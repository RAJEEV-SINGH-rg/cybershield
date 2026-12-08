from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "CipherGuard AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "cipherguard_super_secret_jwt_key_2026_adaptive_defense_987654321")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hours for demo simplicity
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./cipherguard.db")
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
    ]
    
    # Demo & AI settings
    DEMO_MODE: bool = True
    LLM_PROVIDER: str = "mock-explainable-agent"
    
    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
