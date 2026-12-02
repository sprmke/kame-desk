<p align="center">
  <img src="./docs/screenshots/logo.svg" alt="KameDesk logo" width="88" />
</p>

# KameDesk

**A clinic desk for one doctor and one secretary: scheduling, live waiting room, SOAP notes, prescriptions, billing, documents, and an AI clinic assistant that can execute real dashboard actions.**

Built for Philippine private clinics. KameDesk keeps the front desk, consult room, and books in one calm workspace: Asia/Manila times, HMO and PhilHealth workflows, payer records, and an append-only audit trail behind every change.

<p align="center">
  <img src="./docs/screenshots/dashboard.png" alt="KameDesk dashboard" width="900" />
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#tech-stack">Tech Stack</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TanStack_Start-000?style=flat-square" alt="TanStack Start" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss" alt="Tailwind" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python" alt="Python" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis" alt="Redis" />
  <img src="https://img.shields.io/badge/Cloudflare-Pages-F38020?style=flat-square&logo=cloudflare" alt="Cloudflare Pages" />
  <img src="https://img.shields.io/badge/PydanticAI-7C3AED?style=flat-square" alt="PydanticAI" />
</p>

---

## Features

### Scheduling & front desk

- Appointment lifecycle: Scheduled, Confirmed, Cancelled, No Show, Rescheduled
- Day-of visit status: Arrived, In Consultation, Completed
- Drag-and-drop calendar, walk-ins, recurring series, and **double-booking prevention** enforced by Postgres
- Public self-service booking link
- **Live waiting room** with WebSocket updates and a kanban board
- Mobile shell for front-desk tablets: Calendar, Waiting, Patients, More

### Patients & clinical records

- Patient registry with search, duplicate detection, and clinic-scoped records
- **Versioned SOAP notes** (Subjective, Objective, Assessment, Plan) with vitals, diagnoses, and specialty templates
- Prescriptions with safety checks and PDF export
- Clinical orders, document generation, and patient-scoped timelines
- Patient portal for visits, documents, and invoices

### Billing & documents

- Invoices, payments, credit notes, and membership plans
- PH payer workflows: eligibility checks, LOA requests, and insurance claims
- Document templates for certificates, referrals, and receipts
- BIR receipt numbering and printable PDFs

### Communications & retention

- Appointment reminders across email, SMS, and WhatsApp channels
- Staff notification center for operational alerts
- NPS surveys and recall rules
- Public reminder and referral links

### AI Clinic Assistant

- Chat panel that executes **real dashboard actions**: book, reschedule, draft SOAP, check balances, generate documents
- **Tiered risk model** (Tier 0 read-only, Tier 1 auto-execute, Tier 2 confirm-required) computed server-side
- Clinical writes and patient messages always require human confirmation
- Full audit trail through the append-only `activity_log`
- AI SOAP drafting, billing extraction assist, and patient-facing FAQ assistant

### Platform & operations

- JWT auth with clinic-scoped roles: owner, admin, doctor, reception
- Multi-clinic organizations and workspace switching
- Platform console for tenants, feature flags, and metrics
- Reports, operational analytics, and searchable activity log
- Offline-resilient SOAP queue for degraded connectivity

---

## Screenshots

|                 Sign in                  |                   Dashboard                    |
| :--------------------------------------: | :--------------------------------------------: |
| ![Sign in](./docs/screenshots/login.png) | ![Dashboard](./docs/screenshots/dashboard.png) |

|                     Schedule                     |                   Appointment calendar                   |
| :----------------------------------------------: | :------------------------------------------------------: |
| ![Schedule](./docs/screenshots/appointments.png) | ![Appointment calendar](./docs/screenshots/calendar.png) |

|                     Waiting room                     |                   Patients                   |
| :--------------------------------------------------: | :------------------------------------------: |
| ![Waiting room](./docs/screenshots/waiting-room.png) | ![Patients](./docs/screenshots/patients.png) |

|                     Patient chart                      |                   SOAP note                    |
| :----------------------------------------------------: | :--------------------------------------------: |
| ![Patient chart](./docs/screenshots/patient-chart.png) | ![SOAP note](./docs/screenshots/soap-note.png) |

|                       Invoices                       |                      Claims                      |
| :--------------------------------------------------: | :----------------------------------------------: |
| ![Invoices](./docs/screenshots/billing-invoices.png) | ![Claims](./docs/screenshots/billing-claims.png) |

|                       Insights                       |                     Activity log                     |
| :--------------------------------------------------: | :--------------------------------------------------: |
| ![Insights](./docs/screenshots/insights-revenue.png) | ![Activity log](./docs/screenshots/activity-log.png) |

|                   Documents                    |                       Services and fees                        |
| :--------------------------------------------: | :------------------------------------------------------------: |
| ![Documents](./docs/screenshots/documents.png) | ![Services and fees](./docs/screenshots/settings-services.png) |

|                     Staff alerts                      |                      Public booking                      |
| :---------------------------------------------------: | :------------------------------------------------------: |
| ![Staff alerts](./docs/screenshots/notifications.png) | ![Public booking](./docs/screenshots/public-booking.png) |

<p align="center">
  <img src="./docs/screenshots/assistant.png" alt="KameDesk AI clinic assistant" width="900" />
</p>

<p align="center">
  <img src="./docs/screenshots/dashboard-dark.png" alt="KameDesk dashboard in dark mode" width="900" />
</p>

---

## Tech Stack

| Layer             | Technology                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Monorepo          | [pnpm](https://pnpm.io/) workspaces + [Turborepo](https://turbo.build/)                                                                    |
| Frontend          | [React 19](https://react.dev/) + [TanStack Start](https://tanstack.com/start) + [Vite](https://vite.dev/) + TypeScript                     |
| Routing / data    | [TanStack Router](https://tanstack.com/router), [TanStack Query](https://tanstack.com/query), [TanStack Table](https://tanstack.com/table) |
| Forms             | React Hook Form + [Zod](https://zod.dev/)                                                                                                  |
| UI                | [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)                                                             |
| Backend           | [FastAPI](https://fastapi.tiangolo.com/) (Python). Owns all business logic                                                                 |
| ORM / migrations  | [SQLAlchemy 2](https://www.sqlalchemy.org/) (async) + [Alembic](https://alembic.sqlalchemy.org/)                                           |
| Database          | [PostgreSQL](https://www.postgresql.org/) ([Neon](https://neon.tech/)) + [pgvector](https://github.com/pgvector/pgvector)                  |
| Jobs / cache      | [Redis](https://redis.io/) + [ARQ](https://arq-docs.helpmanual.io/) on the API host                                                        |
| Realtime          | FastAPI WebSockets                                                                                                                         |
| Files             | [Cloudflare R2](https://www.cloudflare.com/products/r2/) (presigned URLs)                                                                  |
| AI                | [PydanticAI](https://ai.pydantic.dev/), OpenAI / Gemini APIs, faster-whisper transcription                                                 |
| API client        | [Orval](https://orval.dev/) (OpenAPI to TypeScript + TanStack Query hooks)                                                                 |
| Web hosting       | [Cloudflare Pages](https://pages.cloudflare.com/)                                                                                          |
| API hosting       | Hetzner VPS (uvicorn + ARQ worker + Redis)                                                                                                 |
| Email / messaging | Resend, Twilio SMS, Meta WhatsApp (optional, clinic opt-in)                                                                                |

---

<p align="center">
  Built for clinics that need one system for the front desk, the consult room, and the books, with an assistant that does the clicking when staff are busy.
</p>
