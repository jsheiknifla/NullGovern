# NullGovern

**Enterprise Governance, Risk, Compliance (GRC), Audit, Documentation, Security, and Operations Management Platform**

Developed by **NullGrids Labs**

---

## Overview

NullGovern is a production-ready, multi-tenant enterprise SaaS platform built for startups, educational institutions, cybersecurity companies, enterprises, and government organizations. This repository contains the **foundation layer** — all business modules (GRC, Risk, Audit, etc.) plug into this core without modifying it.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS, Zustand |
| Backend | NestJS, TypeScript, Passport JWT |
| Database | PostgreSQL 16 |
| ORM | TypeORM |
| Auth | JWT Access Token + Refresh Token |
| Infrastructure | Docker, Docker Compose |

---

## Architecture

```
NullGovern/
├── backend/                    # NestJS API
│   └── src/
│       ├── auth/               # JWT auth, strategies, guards
│       ├── users/              # User management
│       ├── organizations/      # Tenant/org management
│       ├── rbac/               # Roles, permissions, overrides
│       ├── settings/           # Tenant-scoped key-value settings
│       ├── activity-log/       # Immutable audit trail
│       ├── notifications/      # In-app notification engine
│       ├── search/             # Cross-module search index
│       ├── numbering/          # Auto record numbering (GOV-0001)
│       ├── status/             # Configurable status definitions
│       ├── common/             # Shared entities, DTOs, guards, decorators
│       ├── workflow/           # Scaffold: workflow engine interface
│       ├── approval/           # Scaffold: approval engine interface
│       ├── file-storage/       # Scaffold: file storage interface
│       ├── report/             # Scaffold: report generator interface
│       ├── ai/                 # Scaffold: AI service interface
│       └── module-registry/    # Scaffold: pluggable module registry
│
├── frontend/                   # React + Vite SPA
│   └── src/
│       ├── api/                # Axios client + all API calls
│       ├── components/
│       │   ├── ui/             # Reusable: Button, Input, Modal, DataTable, Badge, etc.
│       │   ├── GlobalLayout    # App shell
│       │   ├── Sidebar         # Collapsible navigation
│       │   ├── TopBar          # Search, notifications, user menu
│       │   └── ProtectedRoute  # Auth guard
│       ├── pages/
│       │   ├── auth/           # Login, Register, ForgotPassword
│       │   ├── users/          # Users management page
│       │   ├── rbac/           # Roles & permissions page
│       │   └── settings/       # Organization settings page
│       ├── store/              # Zustand: auth, ui, notifications
│       └── types/              # Shared TypeScript interfaces
│
└── docker/                     # Dockerfiles + nginx config
```

---

## Multi-Tenancy

Every domain entity extends `TenantAwareEntity` which enforces:
- `tenantId` — complete data isolation per organization
- `createdBy`, `updatedBy` — full audit metadata
- `status`, `approvalStatus` — workflow-ready
- `version` — optimistic locking
- `attachments` — JSONB file references
- `deletedAt` — soft delete

---

## RBAC System

- Roles are tenant-scoped
- Permissions follow `module:action` format (e.g. `users:view`, `audit:export`)
- Per-user permission overrides (grant or deny individual permissions)
- JWT payload carries resolved permissions — no DB hit per request
- `@RequirePermissions('users:view')` decorator on any controller method

---

## Foundation Services (Scaffolded)

| Service | Status | Description |
|---|---|---|
| Workflow Engine | Interface ready | State machine for record transitions |
| Approval Engine | Interface ready | Multi-step approval chains |
| Notification Engine | Implemented | In-app + email + webhook |
| Audit Logging | Implemented | Immutable activity trail |
| File Storage | Interface ready | S3-compatible attachment storage |
| Report Generator | Interface ready | PDF/Excel report generation |
| Search Engine | Implemented | Cross-module full-text search |
| AI Service | Interface ready | LLM integration hooks |
| Module Registry | Interface ready | Pluggable module discovery |

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- PostgreSQL 16
- npm

### 1. Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

```bash
# Backend
cp .env.example .env
# Edit backend/.env with your DB credentials and JWT secret

# Frontend
cp .env.example .env
# VITE_API_URL=http://localhost:3000
```

### 3. Start PostgreSQL

Make sure PostgreSQL is running and the database `nullgovern` exists:

```sql
CREATE DATABASE nullgovern;
```

### 4. Run the backend

```bash
cd backend
npm run start:dev
# API available at http://localhost:3000
```

### 5. Run the frontend

```bash
cd frontend
npm run dev
# App available at http://localhost:5173
```

---

## Quick Start (Docker)

```bash
# Copy and configure environment
cp .env.example .env

# Build and start all services
docker compose up --build

# App:     http://localhost
# API:     http://localhost:3000
# DB:      localhost:5432
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register org + admin user |
| POST | `/api/v1/auth/login` | Login, returns JWT pair |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Revoke refresh token |
| POST | `/api/v1/auth/forgot-password` | Send reset email |
| POST | `/api/v1/auth/reset-password` | Reset with token |
| POST | `/api/v1/auth/verify-email` | Verify email token |
| GET  | `/api/v1/auth/me` | Current user info |

### Users
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/users` | `users:view` |
| GET | `/api/v1/users/me` | authenticated |
| PUT | `/api/v1/users/me` | authenticated |
| GET | `/api/v1/users/:id` | `users:view` |
| PUT | `/api/v1/users/:id` | `users:edit` |
| DELETE | `/api/v1/users/:id` | `users:delete` |

### Organizations
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/organizations/current` | authenticated |
| PUT | `/api/v1/organizations/current` | `organizations:edit` |
| GET | `/api/v1/organizations/current/members` | `users:view` |

### RBAC
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/rbac/roles` | `roles:view` |
| POST | `/api/v1/rbac/roles` | `roles:create` |
| PUT | `/api/v1/rbac/roles/:id` | `roles:edit` |
| DELETE | `/api/v1/rbac/roles/:id` | `roles:delete` |
| PUT | `/api/v1/rbac/roles/:id/permissions` | `permissions:manage` |
| GET | `/api/v1/rbac/permissions` | `roles:view` |
| POST | `/api/v1/rbac/overrides` | `permissions:manage` |

### Settings
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/settings` | `settings:view` |
| GET | `/api/v1/settings/group?name=general` | `settings:view` |
| PUT | `/api/v1/settings` | `settings:edit` |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/notifications` | Get unread notifications |
| PUT | `/api/v1/notifications/:id/read` | Mark as read |

### Search
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/search?q=term` | Cross-module search |

### Activity Logs
| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/activity-logs` | `audit:view` |

---

## Adding a New Module

1. Create `backend/src/<module>/` with entity, service, controller, module files
2. Extend `TenantAwareEntity` for all entities
3. Register in `AppModule`
4. Seed permissions via `RbacService.seedDefaultPermissions`
5. Index records via `SearchService.index`
6. Log events via `ActivityLogService.logEvent`
7. Add frontend route in `App.tsx`
8. Add sidebar entry in `Sidebar.tsx`

---

## Security Notes

- JWT secrets must be rotated in production — never use the default
- `synchronize: true` is disabled in production — use TypeORM migrations
- All routes are protected by `JwtAuthGuard` globally; use `@Public()` to opt out
- Passwords are hashed with bcrypt (cost factor 12)
- Refresh tokens are single-use and revoked on rotation
- All data queries are scoped to `tenantId` — cross-tenant access is impossible by design

---

## License

Proprietary — NullGrids Labs. All rights reserved.
