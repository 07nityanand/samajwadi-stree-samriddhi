# समाजवादी स्त्री समृद्धि योजना — आवेदन फॉर्म

Public application form for Samajwadi Stree Samriddhi Yojana, with a backend and an admin panel.

Live page: GitHub Pages serves `index.html` from this repository.

> **The published form is not connected to a server until you set `API_BASE_URL`** (see [Connect the form](#connect-the-form)).
> Until then, submissions stay in each visitor's browser and never reach the database.

## Layout

| Path | Contents |
|------|----------|
| `frontend/` | Public application form — React, TypeScript, Vite |
| `admin-ui/` | Admin panel — React, TypeScript, Recharts |
| `backend/` | Java 21, Spring Boot 4, Spring Data JPA, Flyway, MySQL 8 |
| `index.html` | Legacy static form (kept for GitHub Pages until you switch DNS) |

The Maven build copies `frontend/dist` to `/` and `admin-ui/dist` to `/admin`, so one Java process serves the public form, the admin panel, and the API.

## Run locally

Requires JDK 21, Maven, Node 22 and MySQL 8.

```sql
CREATE DATABASE samriddhi CHARACTER SET utf8mb4;
CREATE USER 'samriddhi'@'localhost' IDENTIFIED BY '<password>';
GRANT ALL ON samriddhi.* TO 'samriddhi'@'localhost';
```

```bash
(cd frontend && npm ci && npm run build)
(cd admin-ui && npm ci && npm run build)

cd backend
export DB_USERNAME=samriddhi DB_PASSWORD='<password>'
export BOOTSTRAP_ADMIN_USERNAME=superadmin BOOTSTRAP_ADMIN_PASSWORD='<12+ characters>'
export COOKIE_SECURE=false ALLOWED_ORIGINS=http://localhost:5173
mvn spring-boot:run
```

- Public form (packaged): http://localhost:8080
- Admin panel (packaged): http://localhost:8080/admin
- Form hot reload: `cd frontend && npm run dev` → http://localhost:5173
- Admin hot reload: `cd admin-ui && npm run dev` → Vite (proxies `/api` to 8080)
- Tests (in-memory database, no MySQL needed): `cd backend && mvn test`

The tables are created on first start.

## Deploy

GitHub Pages cannot run the backend. You need a server with Docker and a domain whose DNS points to it.

```bash
cp .env.example .env      # fill in every value
docker compose up -d --build
```

1. Open `https://<DOMAIN>` and sign in with the bootstrap account.
2. Create named accounts for each person, then clear the `BOOTSTRAP_*` values in `.env` and run `docker compose up -d`.
3. Schedule encrypted database backups and test restoring one.

The admin panel and API must share one origin. Keep `COOKIE_SECURE=true` (the default).

The `Dockerfile` and `docker-compose.yml` have not yet been run. Try them on a staging server first.

### Connect the form

When the form is served from the same origin as the API (Docker / `mvn spring-boot:run` after `npm run build`), it posts to `/api/public/applications` with no extra URL.

For local Vite: `cd frontend && npm run dev` (proxies `/api` to port 8080). Optional: `VITE_API_BASE=https://<DOMAIN>`.

The legacy `index.html` still uses `API_BASE_URL` if you keep publishing GitHub Pages.

## Roles

| Permission | Super Admin | Admin | Viewer |
|------------|:-:|:-:|:-:|
| Dashboard and applications | ✓ | ✓ | ✓ |
| Full mobile numbers | ✓ | ✓ | masked |
| Export (CSV, Excel, PDF) | ✓ | ✓ | |
| Change status, single and bulk | ✓ | ✓ | |
| Manage admin users, view activity history | ✓ | | |

Viewers still see names and addresses.

## API

| Method and path | Purpose |
|-----------------|---------|
| `POST /api/public/applications` | Form submission (no login; limited per IP) |
| `GET /api/auth/csrf`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/password` | Session |
| `GET /api/admin/dashboard` | Counts and chart data |
| `GET /api/admin/applications`, `GET /api/admin/applications/{id}` | List and detail |
| `PUT /api/admin/applications/{id}/status`, `POST /api/admin/applications/bulk-status` | Status changes (bulk: up to 500) |
| `GET /api/admin/applications/export/{csv,xlsx,pdf}` | Export (Excel up to 200,000 rows, PDF up to 2,000) |
| `GET/POST/PUT /api/admin/users`, `GET /api/admin/activity` | Administration |

List, dashboard and export accept the same filters: `q`, `from`, `to`, `state`, `district`, `constituencyNo`, `status`, `name`, `gender`, `minAge`, `maxAge`, `wedding`, `dues`, `unemployed`, `laptop`.

## Data notes

- Database tables: `applications`, `application_details`, `application_laptop_students`, `application_status_history`, `admin_users`, `roles`, `permissions`, `role_permissions`, `admin_activity_history`.
- The form has no district, state or category field. District is derived from the assembly constituency using
  `backend/src/main/resources/data/constituencies.tsv`; **check that mapping against official records**. State is always Uttar Pradesh. There is no category filter.
- A second submission with the same mobile, applicant name and guardian name is rejected as a duplicate.
- Application IDs look like `SP-2027-000001`.

## Before going live

- **Independent security review.** Required before production; it has not been done.
- **Legal review.** The form collects personal data about voters and promises post-election benefits. Confirm the position under the Digital Personal Data Protection Act, 2023 and with the Election Commission of India, which has advised parties against registering individuals for post-election benefit schemes.
- **Authorisation.** Confirm you are authorised to collect applications in the party's name.
- **Consent notice.** The form does not tell applicants how their data is stored, who can see it, or how to have it deleted.
- **Not included:** mobile OTP verification or CAPTCHA (anyone can submit using any number), multi-factor admin login, field-level encryption (use encrypted disks and backups), data retention and deletion.
- Login and submission rate limits are held in memory, so they apply to a single instance.

The bundled Noto Sans Devanagari font is licensed under the SIL Open Font License 1.1.
