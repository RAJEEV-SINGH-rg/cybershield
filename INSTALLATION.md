# 🚀 Complete Installation & Setup Guide — CyberShield

This is the comprehensive, step-by-step installation guide for **CyberShield** (CipherGuard AI) — covering local development (Windows, macOS, Linux) and Docker containerized deployment.

---

## 📋 Table of Contents

1. [System Prerequisites](#1-system-prerequisites)
2. [Quick Reference (TL;DR)](#2-quick-reference-tldr)
3. [Repository Setup](#3-step-1--clone-the-repository)
4. [Backend Setup (FastAPI & Python)](#4-step-2--backend-setup)
   - [Virtual Environment](#41-create--activate-virtual-environment)
   - [Install Dependencies](#42-install-python-dependencies)
   - [Environment Configuration](#43-configure-environment-variables)
   - [Seed the Database](#44-initialize--seed-database)
   - [Start the Backend Server](#45-start-the-backend-server)
5. [Frontend Setup (React 19 + Vite)](#5-step-3--frontend-setup)
   - [Install Node Dependencies](#51-install-dependencies)
   - [Start Frontend Dev Server](#52-start-vite-dev-server)
6. [Accessing the Application & Demo Accounts](#6-step-4--access-application--demo-credentials)
7. [Running Tests](#7-running-tests--verification)
8. [Docker Compose Deployment](#8-docker-compose-deployment-alternative)
9. [Troubleshooting & FAQ](#9-troubleshooting--faq)

---

## 1. System Prerequisites

Ensure you have the required runtimes installed before proceeding:

| Software | Minimum Version | Recommended | Download Link | Verification Command |
| :--- | :--- | :--- | :--- | :--- |
| **Python** | 3.11.0+ | 3.11.x or 3.12.x | [python.org/downloads](https://www.python.org/downloads/) | `python --version` |
| **Node.js** | 18.0.0+ | 20.x or 22.x LTS | [nodejs.org](https://nodejs.org/) | `node --version` |
| **npm** | 9.0.0+ | 10.x+ | Included with Node.js | `npm --version` |
| **Git** | 2.30+ | Latest | [git-scm.com](https://git-scm.com/) | `git --version` |
| **Docker** *(Optional)* | 24.0+ | Latest Desktop | [docker.com](https://www.docker.com/) | `docker --version` |

---

## 2. Quick Reference (TL;DR)

For experienced developers who want to get up and running immediately:

```bash
# Terminal 1 — Backend
git clone https://github.com/develo-oper-piyush/CyberShield.git
cd CyberShield/backend
python -m venv .venv
# Activate: source .venv/bin/activate (Linux/macOS) OR .\.venv\Scripts\Activate.ps1 (Windows)
pip install -r requirements.txt
python -m app.seed
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 — Frontend
cd CyberShield/frontend
npm install
npm run dev

# Open http://localhost:5173 (Demo login: analyst@cipherguard.ai / Analyst123!@#)
```

---

## 3. Step 1 — Clone the Repository

Clone the project from GitHub and navigate to the project directory:

```bash
git clone https://github.com/develo-oper-piyush/CyberShield.git
cd CyberShield
```

---

## 4. Step 2 — Backend Setup

The backend is built with **FastAPI**, **SQLAlchemy ORM**, **Pydantic v2**, and **Argon2id / PyJWT** security.

### 4.1. Create & Activate Virtual Environment

Navigate into the `backend/` directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment according to your operating system:

#### 🟢 Windows PowerShell
```powershell
.\.venv\Scripts\Activate.ps1
```
> *Note:* If PowerShell blocks script execution, run:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

#### 🟢 Windows Command Prompt (CMD)
```cmd
.venv\Scripts\activate.bat
```

#### 🟢 macOS / Linux (bash/zsh)
```bash
source .venv/bin/activate
```

When activated, your terminal prompt will be prefixed with `(.venv)`.

---

### 4.2. Install Python Dependencies

With your virtual environment active, install all packages:

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

#### Dependencies included:
- `fastapi`, `uvicorn[standard]` — High-performance ASGI framework and web server
- `sqlalchemy` — Modern Python SQL toolkit & ORM
- `pydantic`, `pydantic-settings` — Data parsing, validation, and typed environment settings
- `pyjwt[crypto]`, `cryptography` — RFC 7519 JWT Bearer tokens and cryptographic algorithms
- `argon2-cffi` — Memory-hard password hashing (Argon2id)
- `python-multipart` — Support for multipart form data & binary file uploads
- `email-validator` — RFC-compliant email validation
- `httpx` — Modern async HTTP client for SSRF-safe scanning
- `pytest` — Comprehensive automated testing framework

---

### 4.3. Configure Environment Variables

From the root of the project or inside `backend/`:

#### Windows PowerShell:
```powershell
Copy-Item ..\.env.example .env
```

#### macOS / Linux:
```bash
cp ../.env.example .env
```

#### Default `.env` values (ready for out-of-the-box local development):
```ini
PROJECT_NAME="CyberShield — CipherGuard AI"
API_V1_STR="/api/v1"
ENVIRONMENT="development"
DEBUG=true

# Database (Default: zero-config SQLite)
DATABASE_URL="sqlite:///./cipherguard.db"

# JWT Security
SECRET_KEY="cipherguard-super-secret-production-key-change-in-prod-please"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# CORS
BACKEND_CORS_ORIGINS=["http://localhost:5173","http://localhost:3000","http://127.0.0.1:5173"]
```

---

### 4.4. Initialize & Seed Database

Populate your local SQLite database (`cipherguard.db`) with test fixtures, pre-seeded accounts, realistic threat telemetry, mock AI agent investigations, and incidents:

```bash
python -m app.seed
```

You should see output confirming:
- Schema tables created
- 3 test users created with hashed passwords
- Initial threat scans and indicators seeded
- Demo incidents and AI agent investigation events logged

---

### 4.5. Start the Backend Server

Launch Uvicorn in auto-reload development mode:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### Backend Endpoints:
- 🔗 **API Base**: `http://127.0.0.1:8000`
- 🩺 **Health Check**: `http://127.0.0.1:8000/api/v1/health`
- 📑 **Interactive OpenAPI / Swagger UI**: `http://127.0.0.1:8000/api/v1/docs`
- 📘 **ReDoc Documentation**: `http://127.0.0.1:8000/api/v1/redoc`

Keep this terminal running.

---

## 5. Step 3 — Frontend Setup

The frontend is a single-page application built with **React 19**, **Vite 6**, **Tailwind CSS v4**, **Three.js WebGL**, and **shadcn/ui + SkiperUI**.

### 5.1. Install Dependencies

Open a **new separate terminal window**, navigate to `frontend/`:

```bash
cd CyberShield/frontend
npm install
```

*(If you ever encounter peer dependency conflicts with newer node packages, run `npm install --legacy-peer-deps`)*

### 5.2. Start Vite Dev Server

Run the development server:

```bash
npm run dev
```

The frontend will start at:
- 🌐 **http://localhost:5173**

Vite's reverse proxy is configured in `vite.config.ts` to automatically route all `/api` requests to `http://127.0.0.1:8000`, so no CORS issues occur during local development.

---

## 6. Step 4 — Access Application & Demo Credentials

1. Open your web browser and visit **http://localhost:5173**
2. Browse the interactive landing page featuring the live Three.js 3D security sphere.
3. Click **"Sign In"** or go to **http://localhost:5173/login**
4. Log in using any of the pre-configured demo accounts or click **"Launch Live Analyst Workspace"**:

### Pre-Configured Demo Accounts

| Role | Email Address | Password | Privileges / Permissions |
| :--- | :--- | :--- | :--- |
| 🛡️ **Lead SOC Analyst** | `analyst@cipherguard.ai` | `Analyst123!@#` | URL/Email/File/Quantum Scans, Threat Triage, Incidents, AI Agent Containment Approvals |
| 👑 **Organization Admin** | `admin@cipherguard.ai` | `Admin123!@#` | Full administrative control, system audit logs, security settings, user governance |
| 💻 **Developer / User** | `developer@cipherguard.ai` | `Dev123!@#` | Self-service vulnerability scanning, privacy/PII redactor, compliance report downloads |

---

## 7. Running Tests & Verification

### Backend Automated Test Suite (Pytest)
Run the 14 passing automated unit and integration tests:

```bash
cd backend
python -m pytest tests/ -v
```

Tests cover:
- URL scanner SSRF prevention (blocking RFC 1918 CIDRs and loopback addresses)
- Email phishing detection (DKIM/DMARC/SPF and BEC heuristics)
- Static binary file inspection (magic byte signatures)
- Privacy & PII redactor
- Authentication routes and JWT token issuance

### Frontend Build Verification
Verify production bundle compilation with zero TypeScript errors:

```bash
cd frontend
npm run build
```

---

## 8. Docker Compose Deployment (Alternative)

If you prefer using Docker to run the entire stack in isolated containers without installing Python or Node.js locally:

### 8.1. Build & Run
From the project root:

```bash
docker-compose up --build
```

### 8.2. Services Started:
- **Backend**: Container running FastAPI at port `8000`
- **Frontend**: Container running Nginx / Vite production preview at port `5173`

### 8.3. Stop Containers:
```bash
docker-compose down
```

---

## 9. Troubleshooting & FAQ

### Q: `ModuleNotFoundError: No module named 'app'`
**Solution**: Make sure you run python commands from inside the `backend/` directory (`cd backend`), or specify `PYTHONPATH=.`.

### Q: Port 8000 is already in use
**Solution**:
- On Windows: Run `Get-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess | Stop-Process`
- On macOS/Linux: Run `lsof -ti :8000 | xargs kill -9`
- Or run Uvicorn on another port: `python -m uvicorn app.main:app --port 8001 --reload` (remember to adjust `vite.config.ts` proxy target accordingly).

### Q: `401 Unauthorized` when attempting to log in
**Solution**: Ensure you ran the seed script (`python -m app.seed`) inside `backend/` before logging in so the demo user records are created with proper Argon2id password hashes.

### Q: PowerShell Execution Policy error
**Solution**: Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in PowerShell, then re-run the activation script `.\.venv\Scripts\Activate.ps1`.

### Q: Database locked error (`sqlite3.OperationalError: database is locked`)
**Solution**: SQLite allows only one writer at a time. If a previous test or process is holding a lock, close active Python processes or delete `backend/cipherguard.db` and re-run `python -m app.seed`.
