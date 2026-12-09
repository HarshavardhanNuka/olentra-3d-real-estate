# Aurelia Residences — Interactive 3D Real-Estate Experience

A concept real-estate website built for the Olentra Technologies assignment. The experience combines an interactive 3D building explorer, floor and apartment selection, illustrative apartment plans, 360° sample room tours, and a viewing-request form that sends email through a Bun + Elysia API and Gmail SMTP.

**Live website:** https://frontend-harshavardhan9.vercel.app  
**Backend API:** https://olentra-backend.vercel.app  
**Backend health check:** https://olentra-backend.vercel.app/health

> **Concept disclaimer:** Aurelia Residences, its building, apartment layouts, areas, availability labels, location details and marketing copy are illustrative demonstration content. They do not represent verified property listings or a real development. Apartment plans are marked illustrative and not to scale.

## Features

- Interactive 3D two-tower building using Three.js and React Three Fiber.
- Orbit controls and selectable floors with a highlighted level.
- Interactive illustrative floor plate with selectable apartment cards.
- Apartment details including area, bedrooms, bathrooms, balconies and availability.
- Detailed illustrative apartment plan for the selected residence.
- Draggable 360° living-room and bedroom sample panoramas.
- Responsive Next.js interface.
- Viewing form with server-side validation.
- Email notification to the property-team inbox and a confirmation email to the visitor.

## Technology

### Frontend — `frontend/`
- Next.js (App Router) and React
- JavaScript
- Three.js
- React Three Fiber and Drei
- Tailwind CSS (project setup) and custom CSS
- lucide-react icons

### Backend — `backend/`
- Bun runtime
- Elysia
- `@elysia/cors`
- Nodemailer
- Gmail SMTP using a Google App Password

## Repository layout

```text
.
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   │   ├── BuildingScene.js
│   │   │   └── RoomTour.js
│   │   ├── page.js
│   │   ├── globals.css
│   │   └── layout.js
│   ├── public/
│   ├── .env.example
│   └── package.json
└── backend/
    ├── index.js
    ├── package.json
    ├── bun.lock
    ├── .env.example
    ├── vercel.json
    └── Dockerfile
```

The deployable Next.js app is in `frontend/`; the Elysia API is in `backend/`. Configure each Vercel project to use its respective root directory.

## Run locally

### Requirements

- Node.js and npm for the frontend
- Bun for the backend
- A Gmail account with 2-Step Verification enabled and an App Password for SMTP email delivery

### 1. Configure and start the backend

In PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
```

Open `backend/.env` and set the values:

| Variable | Description | Local example |
|---|---|---|
| `PORT` | Local API port | `3001` |
| `FRONTEND_URL` | Exact frontend origin allowed by CORS | `http://localhost:3000` |
| `SMTP_HOST` | SMTP server | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP TLS port | `465` |
| `SMTP_SECURE` | Use TLS | `true` |
| `SMTP_USER` | Gmail address used to send email | Your Gmail address |
| `SMTP_APP_PASSWORD` | Google App Password (remove spaces) | Your App Password |
| `CONTACT_RECEIVER_EMAIL` | Inbox that receives viewing requests | Your receiving email |

Install dependencies and start the API:

```powershell
bun install
bun run index.js
```

The local API runs at `http://localhost:3001`. Keep this terminal open.

### 2. Configure and start the frontend

Open a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Then install and run:

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

The frontend and backend run in separate terminals. Restart the Next.js development server after changing `NEXT_PUBLIC_API_URL`.

## API

### Health check

`GET /health`

Example response:

```json
{ "status": "ok" }
```

### Submit a viewing request

`POST /api/bookings`

Content type: `application/json`

Request body:

```json
{
  "name": "Sample Visitor",
  "email": "visitor@example.com",
  "phone": "+91 9876543210",
  "preferredDate": "2027-01-15",
  "message": "Requested residence: A-01 — 3 Bed Corner\nSelected level: 8\nVisitor message: Morning"
}
```

The API validates the input, emails the booking details to `CONTACT_RECEIVER_EMAIL`, and attempts to send a confirmation email to the visitor. The response includes `success` and `confirmationSent`.

## Deployment

The two applications are deployed as separate Vercel projects from this repository.

### Frontend — Vercel

- Repository: `HarshavardhanNuka/olentra-3d-real-estate`
- Root Directory: `frontend`
- Framework preset: Next.js
- Environment variable:

| Variable | Production value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://olentra-backend.vercel.app` |

Live frontend: https://frontend-harshavardhan9.vercel.app

### Backend — Vercel

- Repository: `HarshavardhanNuka/olentra-3d-real-estate`
- Root Directory: `backend`
- Framework preset: Elysia
- `backend/vercel.json` selects the Bun runtime.
- Configure the following variables in the backend Vercel project:

| Variable | Description |
|---|---|
| `SMTP_HOST` | Gmail SMTP host |
| `SMTP_PORT` | SMTP port (465) |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | Gmail sender address |
| `SMTP_APP_PASSWORD` | Google App Password |
| `CONTACT_RECEIVER_EMAIL` | Recipient inbox for booking notifications |
| `FRONTEND_URL` | Exact deployed frontend origin: `https://frontend-harshavardhan9.vercel.app` |

Live backend: https://olentra-backend.vercel.app

Do not commit `.env`, `.env.local`, Gmail credentials or App Passwords. Add secrets only through the hosting provider's environment-variable settings. The frontend API URL is public configuration; never put SMTP credentials in the frontend.

### Redeploy after changing variables

- Changes to `NEXT_PUBLIC_API_URL` require a new frontend build/deployment.
- Changes to backend SMTP or CORS variables require a new backend deployment.
- `FRONTEND_URL` must exactly match the browser origin, without a trailing slash.

## 3D building model and 360° room-tour asset credits

### Interactive building model

The architectural tower mesh is [Apartment Tower Block](https://mint.gg/free-3d-models/apartment-tower-block) from [Mint](https://mint.gg/), supplied as a 3.8 MB GLB and released under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The scene uses two scaled instances of the model. Since the source is a single mesh, the 12-level picker uses transparent interaction zones and a gold perimeter highlight band to indicate the selected conceptual level; the source mesh itself is not split into individually editable floor meshes.

### 360° room panoramas

The room-tour panoramas are sample interior assets from [Poly Haven](https://polyhaven.com/), released under CC0:

- [Lythwood Lounge](https://polyhaven.com/a/lythwood_lounge) — Greg Zaal / Poly Haven
- [Relax Inn Seaview Suite](https://polyhaven.com/a/relax_inn_seaview_suite) — Dario Barresi and Jenelle van Heerden / Poly Haven

These are illustrative sample interiors, not photographs of a specific Aurelia apartment.

## Verification

The production booking flow was tested successfully: the deployed website submitted a viewing request, the backend processed it, the property-team notification arrived, and the visitor confirmation email arrived.

For local checks, visit `http://localhost:3001/health` while the backend is running and submit the form from `http://localhost:3000`.

## License

This repository was created as an assignment demonstration. Third-party visual assets retain their respective licenses; the room-tour panoramas listed above are CC0 assets from Poly Haven.
