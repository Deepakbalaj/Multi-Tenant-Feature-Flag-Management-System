# Multi-Tenant Feature Flag Management System

Small SaaS-like assignment implementation with one Node.js backend and three frontends.

## Stack

- Backend: Node.js, Express
- Frontend: plain HTML/CSS/JavaScript
- Database: JSON file persistence at `data/db.json`
- Authentication: custom HMAC-signed token and custom password hashing with Node `crypto`

## Run

```bash
cd feature-flag-system
npm install
npm start
```

Open:

- Super Admin: `http://localhost:4000/super-admin/`
- Organization Admin: `http://localhost:4000/admin/`
- End User: `http://localhost:4000/user/`

Default super admin credentials:

- Email: `super@flags.local`
- Password: `super123`

They can be overridden with:

```bash
SUPER_ADMIN_EMAIL=owner@example.com SUPER_ADMIN_PASSWORD=change-me TOKEN_SECRET=secret npm start
```

## Flow

1. Log in as Super Admin.
2. Create an organization.
3. Open the Admin app, sign up under that organization, and create feature flags.
4. Open the User app, select the organization, enter a feature key, and check whether it is enabled.

## API Summary

- `POST /api/super/login`
- `GET /api/organizations`
- `POST /api/organizations`
- `GET /api/public/organizations`
- `POST /api/admin/signup`
- `POST /api/admin/login`
- `GET /api/admin/feature-flags`
- `POST /api/admin/feature-flags`
- `PATCH /api/admin/feature-flags/:id`
- `DELETE /api/admin/feature-flags/:id`
- `POST /api/features/check`

## Notes And Trade-Offs

- The data store is intentionally simple and persistent enough for an assignment. A production system would use a real database with unique indexes and migrations.
- Tokens are custom and short-lived for 24 hours. A production system would add refresh tokens, stronger session invalidation, HTTPS-only cookies, and CSRF protections where relevant.
- End users do not create accounts because the assignment asks for a simple check form. The selected organization represents the user's organization.
