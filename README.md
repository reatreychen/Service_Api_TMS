# TMS Backend (`Service_Api_TMS`)

A production-ready **Ticket Management & Support Desk REST + WebSocket API** built with **NestJS 10**, **TypeORM**, and **PostgreSQL**. Powers customer support ticketing, real-time agent chat & notifications, RBAC, knowledge base, reporting, audit logging, and AI/Telegram integrations.

---

## Tech Stack

- **Framework:** NestJS 10 + TypeScript 5.5 (`Node.js >= 20`)
- **Database:** PostgreSQL + TypeORM 0.3 (SSL-ready for Neon / cloud Postgres)
- **Auth & Security:** Passport JWT (access + refresh tokens), Google OAuth 2.0, `bcryptjs`, role & permission RBAC
- **Real-Time:** Socket.IO (`@nestjs/platform-socket.io`) for live chat and notifications
- **Docs & Validation:** Swagger / OpenAPI (`@nestjs/swagger`), `class-validator`, `class-transformer`
- **Integrations:** Cloudinary (attachments), Nodemailer, Telegram Bot, Google Gemini AI Assist
- **Containerization:** Multi-stage Docker build (Node 20 Alpine, non-root user)

---

## Project Structure

```text
src/
├── main.ts                         # App bootstrap, CORS, ValidationPipe, Swagger (/api/v1/docs)
├── app.module.ts                   # Root module & environment config
├── cloudinary/                     # Cloudinary file upload provider
├── config/
│   └── typeorm.config.ts           # PostgreSQL / TypeORM factory & entity registration
└── modules/
    ├── ai-assist/                  # /api/v1/ai-assist
    ├── audit-logs/                 # /api/v1/audit-logs
    ├── auth/                       # /api/v1/auth (JWT + Google OAuth 2.0)
    ├── categories/                 # /api/v1/categories
    ├── chat-messages/              # /api/v1/chat-messages
    ├── chat-sessions/              # /api/v1/chat/sessions
    ├── departments/                # /api/v1/departments
    ├── knowledge-base-articles/    # /api/v1/kb/articles
    ├── notifications/              # /api/v1/notifications
    ├── permissions/                # /api/v1/permissions
    ├── pricing-plans/              # /api/v1/pricing-plans
    ├── reports/                    # /api/v1/reports
    ├── resources/                  # /api/v1/resources
    ├── role-permissions/           # Role-to-permission mappings
    ├── roles/                      # /api/v1/roles
    ├── telegram/                   # /api/v1/telegram
    ├── ticket-assignments/         # /api/v1/ticket-assignments
    ├── ticket-attachments/         # /api/v1/ticket-attachments
    ├── ticket-comments/            # /api/v1/ticket-comments
    ├── ticket-logs/                # /api/v1/ticket-logs
    ├── tickets/                    # /api/v1/tickets
    └── users/                      # /api/v1/users
```

---

## Getting Started (Local Development)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` (or `.env.development`) and fill in your credentials:

```bash
cp .env.example .env
```

Key environment variables:

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | HTTP server port | `8000` |
| `NODE_ENV` | Runtime environment (`development` / `production`) | `production` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db?sslmode=require` |
| `DB_SSL` | Enable SSL for DB connection | `true` |
| `DB_SYNC` | TypeORM auto-sync schema (keep `false` in production) | `false` |
| `SECRET_KEY_ACCESS_TOKEN` | Secret for signing JWT access tokens | — |
| `SECRET_KEY_REFRESH_TOKEN` | Secret for signing JWT refresh tokens | — |
| `ACCESS_TOKEN_EXPIRES_IN` | Access token TTL | `15m` |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token TTL | `7d` |
| `FRONTEND_URL` | Primary frontend origin allowed by CORS | `http://localhost:3000` |
| `CORS_ORIGINS` | Comma-separated list of allowed CORS origins | `https://your-app.vercel.app,http://localhost:3000` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | — |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | — |
| `GOOGLE_CALLBACK_URL` | OAuth redirect callback URL | `http://localhost:8000/api/v1/auth/google/callback` |
| `CLOUDINARY_NAME` / `_API_KEY` / `_API_SECRET` | Cloudinary credentials for ticket attachments | — |
| `TELEGRAM_BOT_TOKEN` / `DEFAULT_TELEGRAM_CHAT_ID` | Telegram bot alerts (optional) | — |
| `SKIP_TELEGRAM_INIT` | Set `true` to disable Telegram bot initialization | `false` |
| `GEMINI_API_KEY` | Google Gemini API key for AI Assist (optional) | — |
| `SKIP_SEED_ON_BOOT` | Set `true` if database is already seeded | `false` |

### 3. Run the server

```bash
# Development (watch mode)
npm run start:dev

# Production build & run
npm run build
npm run start:prod
```

Once running:
- **API Base URL:** `http://localhost:8000/api/v1`
- **Swagger UI:** `http://localhost:8000/api/v1/docs`

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run start:dev` | Start NestJS in watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start:prod` | Run compiled production server (`node dist/main`) |
| `npm run lint` | Run ESLint with auto-fix |
| `npm run test` | Run Jest unit tests |
| `npm run seed:audit-logs` | Run audit log seed script (`scripts/seed-audit-logs.js`) |

---

## Docker & SnapDeploy Deployment

This repository includes a multi-stage [`Dockerfile`](./Dockerfile) and [`.dockerignore`](./.dockerignore) configured for container platforms such as **SnapDeploy**.

### Build and run locally with Docker

```bash
docker build -t tms-backend .
docker run --rm -p 8000:8000 --env-file .env tms-backend
```

### Deploy on SnapDeploy Containers

1. Go to [SnapDeploy Containers](https://snapdeploy.dev/containers) and connect the `reatreychen/Service_Api_TMS` GitHub repository (`main` branch).
2. SnapDeploy automatically detects the `Dockerfile` (`node:20-alpine`, non-root user, listens on `$PORT` defaulting to `8000`).
3. Set container port to **`8000`**.
4. Add all environment variables from [`.env.example`](./.env.example) in the SnapDeploy container settings.
5. After deployment, update:
   - `GOOGLE_CALLBACK_URL` to `https://<your-snapdeploy-url>/api/v1/auth/google/callback` (and register it in Google Cloud Console).
   - `FRONTEND_URL` & `CORS_ORIGINS` with your deployed Vercel frontend URL.

---

## Related Repository

- **Frontend (Next.js):** [UI_TMS](https://github.com/reatreychen/UI_TMS)
