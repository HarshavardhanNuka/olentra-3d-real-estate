# Olentra Real-Estate API

Bun + Elysia backend for the Aurelia Residences interactive real-estate demonstration.

## Responsibilities

- Exposes `GET /health` for deployment health checks.
- Validates viewing requests at `POST /api/bookings`.
- Sends booking details to the configured property-team inbox using Nodemailer and Gmail SMTP.
- Attempts to send a confirmation email to the visitor.
- Restricts browser requests with CORS to the configured frontend origin.

## Requirements

- Bun 1.x
- A Gmail account with 2-Step Verification enabled
- A Google App Password for SMTP

## Local setup

From the `backend/` directory:

```powershell
Copy-Item .env.example .env
bun install
bun run index.js
```

Configure these variables in `.env`:

| Variable | Purpose |
|---|---|
| `PORT` | Local API port; defaults to `3001` |
| `FRONTEND_URL` | Exact allowed browser origin; local default is `http://localhost:3000` |
| `SMTP_HOST` | SMTP server; Gmail uses `smtp.gmail.com` |
| `SMTP_PORT` | Gmail TLS port; use `465` |
| `SMTP_SECURE` | Use TLS; set to `true` |
| `SMTP_USER` | Gmail sender address |
| `SMTP_APP_PASSWORD` | Google App Password (without spaces) |
| `CONTACT_RECEIVER_EMAIL` | Inbox that receives viewing requests |

Never commit `.env` or share the App Password. The backend `.gitignore` excludes dotenv files.

## API routes

### `GET /health`

Returns:

```json
{ "status": "ok" }
```

### `POST /api/bookings`

Accepts JSON fields:

- `name`
- `email`
- `phone`
- `preferredDate`
- `message`

The API validates the submission, sends the main notification to `CONTACT_RECEIVER_EMAIL`, and attempts a confirmation email to the visitor. A successful response includes `success: true` and `confirmationSent`. Invalid input returns HTTP 400; missing email configuration returns HTTP 500; failure sending the main notification returns HTTP 502.

## Vercel deployment

This folder is deployed as its own Vercel project:

- Root Directory: `backend`
- Framework preset: Elysia
- Bun runtime: configured by `vercel.json`

Add the SMTP variables and the production `FRONTEND_URL` in the Vercel project's Environment Variables, then redeploy after changes.

The Elysia instance is exported for Vercel Functions. When `VERCEL` is not set, the file starts a local Bun HTTP server for development.

## Dependencies

- `elysia`
- `@elysia/cors`
- `nodemailer`
