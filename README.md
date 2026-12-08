# CyberShield (CipherGuard AI) — Adaptive Cyber Defense & Quantum-Ready Security

<div align="center">

[![GitHub Repository](https://img.shields.io/badge/GitHub-CyberShield-blue.svg?logo=github)](https://github.com/develo-oper-piyush/CyberShield)
[![Backend Tests](https://img.shields.io/badge/pytest-14%20passed-brightgreen.svg)]()
[![PQC Standards](https://img.shields.io/badge/NIST-FIPS%20203%20%7C%20204%20%7C%20205-blue.svg)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg)]()
[![React](https://img.shields.io/badge/React-19.3-61dafb.svg)]()
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38b2ac.svg)]()
[![JWT Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20Argon2id-orange.svg)]()
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)]()

**CyberShield** (powered by CipherGuard AI) is a full-stack, enterprise-grade cybersecurity platform for students, security analysts, and small businesses. It provides correlated multi-vector threat triage, explainable AI risk scoring, human-authorized defensive operations, and post-quantum cryptographic readiness — inside a premium dark-mode SOC dashboard.

[📦 Complete Installation Guide](#-complete-installation--setup-guide-step-by-step) · [📑 Standalone Installation Guide](INSTALLATION.md) · [🔑 Demo Accounts](#-demo-accounts) · [🌐 API Reference](#-api-reference) · [🛠️ Tech Stack](#-technology-stack)

</div>

---

## ✨ Feature Highlights

| Module | Description |
|--------|-------------|
| 🔍 **URL Scanner** | SSRF protection, homoglyph/IDN detection, typosquatting heuristics |
| 📧 **Email Phishing Analyzer** | SPF/DKIM/DMARC header validation, BEC pattern detection, urgency trigger scoring |
| 🗂️ **File Risk Analyzer** | Zero-execution static inspection — magic bytes, double-extension unmasking, SHA-256 hash |
| 🔏 **Privacy & Secret Scanner** | Detects OpenAI keys, AWS tokens, GitHub PATs, PII (SSN, CC, phone) with redaction preview |
| 👤 **Identity & Login Monitor** | Impossible travel geovelocity, brute force clustering, headless browser fingerprinting |
| 🤖 **AI Security Agent** | Human-in-the-loop autonomous investigations with approval-gated containment actions |
| ⚛️ **Quantum Readiness** | NIST FIPS 203/204/205 evaluation, HNDL scoring, 8-step migration roadmap |
| 📊 **SOC Dashboard** | Real-time posture score, trend charts, severity distribution, recent telemetry table |
| 🔐 **JWT Authentication** | Argon2id password hashing, RFC 7519 JWT Bearer tokens, role-based access control |
| 📋 **Audit Logs** | Immutable chronological event trail with JSON export |
| 🌑 **Premium Dark UI** | Three.js WebGL hero, SkiperUI motion components, smooth cursor, card hover shadows |

---

## 🛠️ Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, Recharts, React Router v7, TanStack Query v5, Three.js, Lenis Smooth Scroll |
| **UI Components** | shadcn/ui (TweakCN Zen theme), SkiperUI motion components, custom smooth cursor |
| **Backend** | Python 3.11+, FastAPI 0.115+, SQLAlchemy 2 ORM, Pydantic v2, Pydantic-Settings |
| **Auth & Security** | Argon2id (argon2-cffi), PyJWT, RBAC, SSRF guards, Security HTTP headers |
| **Database** | SQLite (zero-config dev) · PostgreSQL-ready via DATABASE_URL env var |
| **Testing** | Pytest, FastAPI TestClient |
| **DevSecOps** | Docker, Docker Compose, .env.example |

---

## 📦 Complete Installation & Setup Guide (Step-by-Step)

> 💡 **Looking for a standalone installation document?** You can also view the dedicated [**`INSTALLATION.md`**](INSTALLATION.md) guide.
>
> ⚠️ **Important:** Both the **Backend** (FastAPI) and **Frontend** (Vite + React) must run concurrently for full functionality.

### Prerequisites

| Requirement | Minimum Version | Check Command |
|-------------|----------------|---------------|
| **Python** | 3.11+ | `python --version` |
| **pip** | 23+ | `pip --version` |
| **Node.js** | 18+ | `node --version` |
| **npm** | 9+ | `npm --version` |
| **Git** | 2.30+ | `git --version` |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/develo-oper-piyush/CyberShield.git
cd CyberShield
```

---

### Step 2 — Backend Setup

#### 2a. Navigate to the backend directory
```bash
cd backend
```

#### 2b. Create and activate a virtual environment (Recommended)

macOS / Linux:
```bash
python -m venv .venv
source .venv/bin/activate
```

Windows (PowerShell):
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Windows (Command Prompt):
```cmd
python -m venv .venv
.venv\Scripts\activate.bat
```

#### 2c. Install Python dependencies
```bash
pip install -r requirements.txt
```

Packages installed:
- `fastapi`, `uvicorn` — ASGI web framework & server
- `pydantic`, `pydantic-settings` — Data validation & config
- `sqlalchemy` — ORM & database abstraction
- `pyjwt`, `cryptography` — JWT token generation & verification
- `argon2-cffi` — Argon2id password hashing
- `python-multipart` — File upload support
- `email-validator` — Email format validation
- `httpx`, `pytest` — HTTP client & test runner

#### 2d. Configure environment variables

```bash
# From the project root — copy the example file
cp .env.example backend/.env         # macOS/Linux
Copy-Item .env.example backend\.env  # Windows PowerShell
```

The default SQLite config works out-of-the-box — no changes needed for local development.

#### 2e. Seed the database with demo data

```bash
# Must be run from inside the /backend directory
python -m app.seed
```

This creates `cipherguard.db` (SQLite) and populates it with:
- Pre-seeded user accounts (Analyst, Admin, Developer roles)
- Sample threat scans across all scan types
- Demo incidents, IOC watchlist entries, AI agent investigations
- Audit logs and security notifications

#### 2f. Start the backend API server

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- ✅ API running at: **http://127.0.0.1:8000**
- 📖 Swagger docs: **http://127.0.0.1:8000/api/v1/docs**
- 📘 ReDoc: **http://127.0.0.1:8000/api/v1/redoc**

---

### Step 3 — Frontend Setup

> Open a **new terminal** — keep the backend running in the first terminal.

#### 3a. Navigate to the frontend directory
```bash
cd frontend
```

#### 3b. Install Node.js dependencies
```bash
npm install
```

#### 3c. Start the Vite development server
```bash
npm run dev
```

- ✅ Frontend at: **http://localhost:5173**

---

### Step 4 — Access the Application

1. Open **http://localhost:5173** in your browser
2. You will see the CipherGuard AI landing page with a live Three.js 3D visualizer
3. Navigate to **http://localhost:5173/login**
4. Use any of the demo credentials below, or click **"Launch Live Analyst Workspace"** for instant 1-click access

---

### Optional — Docker Deployment

Run the entire stack with Docker Compose:

```bash
# From the project root
docker-compose up --build
```

Stop the stack:
```bash
docker-compose down
```

---

### Optional — Production Frontend Build

```bash
cd frontend
npm run build
```

Output in `frontend/dist/` — deployable to Nginx, Vercel, Netlify, or any static host.

---

### Troubleshooting

| Issue | Solution |
|-------|----------|
| `ModuleNotFoundError: No module named 'app'` | Run `python -m uvicorn ...` from inside the `/backend` directory, not the project root |
| `Port 8000 already in use` | Kill it: `npx kill-port 8000` or change to `--port 8001` and update Vite proxy in `vite.config.ts` |
| `401 Unauthorized` on login | Run `python -m app.seed` first to create the demo accounts |
| `npm install` fails with peer errors | Try `npm install --legacy-peer-deps` |
| Vite proxy errors or CORS blocked | Ensure backend is running on port 8000 before launching the frontend |
| SQLite database locked | Restart the backend; SQLite only supports one concurrent writer |
| `VerifyMismatchError` | Use the exact credentials from the Demo Accounts table below |
| PowerShell script execution blocked | Run: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |

---

## 🔑 Demo Accounts

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Lead SOC Analyst** | `analyst@cipherguard.ai` | `Analyst123!@#` | Scans, Investigations, Triage, Indicators, Incidents |
| **Organization Admin** | `admin@cipherguard.ai` | `Admin123!@#` | Full platform access including user management |
| **Developer / User** | `developer@cipherguard.ai` | `Dev123!@#` | Self-service scans & compliance reports |

> 💡 On the login page, click **"Launch Live Analyst Workspace"** for instant 1-click demo access.

---

## 🧪 Running Tests

### Backend Tests

```bash
cd backend
python -m pytest tests/ -v
```

Expected: **14 passing** tests covering URL scanner SSRF guards, email phishing detection, file inspection, privacy scanning, and API route auth.

### Frontend Build Validation

```bash
cd frontend
npm run build
```

---

## 🌐 API Reference

All endpoints prefixed with `/api/v1`. ✅ = JWT Bearer token required.

| Module | Endpoint | Method | Auth | Description |
|--------|----------|--------|------|-------------|
| Health | `/health` | GET | ❌ | System health, NIST standards list |
| Auth | `/auth/register` | POST | ❌ | Register new user, returns JWT |
| Auth | `/auth/login` | POST | ❌ | Login with email+password, returns JWT |
| Auth | `/auth/me` | GET | ✅ | Get current user profile |
| Auth | `/auth/logout` | POST | ✅ | Sign out (audit logged) |
| Dashboard | `/dashboard/summary` | GET | ✅ | Posture score, metrics, recent scans |
| Dashboard | `/dashboard/trends` | GET | ✅ | 7-day scan & threat volume trends |
| Scans | `/scans/url` | POST | ✅ | URL analysis (SSRF-safe) |
| Scans | `/scans/email` | POST | ✅ | Email phishing analysis |
| Scans | `/scans/file` | POST | ✅ | Binary file inspection |
| Scans | `/scans/privacy` | POST | ✅ | Secret & PII detection with redaction |
| Scans | `/scans/quantum` | POST | ✅ | NIST PQC evaluation |
| Scans | `/scans` | GET | ✅ | List all scans (filterable) |
| Agent | `/agent/investigations` | POST | ✅ | Dispatch AI investigation |
| Agent | `/agent/investigations` | GET | ✅ | List investigations |
| Agent | `/agent/actions/{id}/approve` | POST | ✅ | Authorize containment action |
| Agent | `/agent/actions/{id}/reject` | POST | ✅ | Reject containment action |
| Incidents | `/incidents` | GET/POST | ✅ | SOC case management |
| Incidents | `/incidents/{id}` | GET/PATCH | ✅ | Case details & status updates |
| Incidents | `/incidents/{id}/notes` | GET/POST | ✅ | Case notes & timeline |
| Threat Intel | `/indicators` | GET/POST | ✅ | IOC watchlist management |
| Threat Intel | `/indicators/{id}/toggle-block` | PATCH | ✅ | Block/unblock indicator |
| Security | `/findings` | GET | ✅ | Threat findings (filterable) |
| Security | `/login-events` | GET | ✅ | Identity anomaly events |
| Reports | `/reports` | GET | ✅ | List downloadable reports |
| Reports | `/reports/download/{id}` | GET | ✅ | Download report (JSON) |
| Audit | `/audit-logs` | GET | ✅ | Immutable audit trail |
| Settings | `/settings/integrations` | GET/PATCH | ✅ | Integration configuration |
| Settings | `/notifications` | GET | ✅ | Security notifications |

---

## 🛡️ Security Model

1. **SSRF Guarding** — URLs are validated against RFC 1918 private CIDRs, cloud metadata (`169.254.169.254`), and loopback addresses. No outbound requests to private space.
2. **Zero-Execution File Triage** — Files analyzed by magic byte offsets and SHA-256 digests in isolated memory buffers. No OS loaders or interpreters invoked.
3. **Argon2id Password Hashing** — Memory-hard hashing resistant to GPU/ASIC brute force. Parameters: `m=65536, t=3, p=4`.
4. **JWT Bearer Tokens** — RFC 7519 compliant HS256-signed tokens with 24-hour expiry, validated on every protected route.
5. **Human-in-the-Loop AI** — The AI Agent cannot execute code or trigger network blocks autonomously. All high-impact actions require explicit operator approval with documented rollback.
6. **Data Minimization** — Detected secrets and PII are masked before frontend transmission and never persisted in plain text.

---

## 📁 Project Structure

```
CyberShield/
├── backend/
│   ├── app/
│   │   ├── api/v1/              # FastAPI route handlers
│   │   │   ├── auth.py          # JWT register/login/me/logout
│   │   │   ├── dashboard.py     # Posture metrics & trends
│   │   │   ├── scans.py         # Multi-vector scan endpoints
│   │   │   ├── agent.py         # AI investigation orchestration
│   │   │   ├── incidents.py     # SOC case management
│   │   │   ├── reports.py       # Report generation & download
│   │   │   ├── security_events.py
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── config.py        # Pydantic settings
│   │   │   ├── database.py      # SQLAlchemy session
│   │   │   └── security.py      # JWT, Argon2id, RBAC
│   │   ├── models/models.py     # ORM models
│   │   ├── schemas/schemas.py   # Pydantic schemas
│   │   ├── detectors/           # Threat detection engines
│   │   ├── agents/              # AI agent logic
│   │   ├── main.py              # FastAPI app factory & CORS
│   │   └── seed.py              # Demo data seeder
│   ├── tests/                   # Pytest suite (14 tests)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── 3d/              # Three.js WebGL visualizer
│   │   │   ├── auth/            # ProtectedRoute guard
│   │   │   ├── layout/          # AppShell sidebar & topbar
│   │   │   └── ui/              # shadcn/ui + SkiperUI
│   │   ├── context/
│   │   │   └── AuthContext.tsx  # JWT auth state management
│   │   ├── lib/api.ts           # Typed API client
│   │   ├── pages/               # All page views
│   │   ├── App.tsx              # Router + AuthProvider
│   │   └── index.css            # Global styles, card hover
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
├── .env.example                 # Environment variable template
├── docker-compose.yml           # Container orchestration
└── README.md
```

---

## 📄 License

Distributed under the **MIT License**. Fork, extend, and contribute freely — security tooling should be accessible to everyone.

---

<div align="center">
Built with ❤️ · Powered by FastAPI + React + Three.js
</div>
