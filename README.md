# MediBridge (Frontend)

Frontend for **MediBridge**, a healthcare appointment and management platform.

- **Live frontend:** https://medibridge-lac-pi.vercel.app
- **Live backend:** https://medibridge-server-i36k.onrender.com
- **Frontend repo:** https://github.com/jahidul-taalha/doctor-client
- **Backend repo:** https://github.com/jahidul-taalha/Doctor-Server

## Overview

MediBridge is a Next.js (App Router) web app for patients, doctors, and admins. It uses the MediBridge Express/MongoDB backend for authentication, doctor discovery, appointment booking, Stripe payments, and role-based dashboards.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- shadcn/ui + Base UI
- Lucide icons

## Roles

- **Patient:** register/login, browse doctors, book appointments, pay eligible pending appointments, view dashboard/appointments/payment history.
- **Doctor:** create/edit own doctor profile, view dashboard stats, review own appointments, approve/decline/complete by allowed rules.
- **Admin:** view platform stats, manage users (role/block/doctor-request approval), manage doctors, manage appointments, view payments.

Public registration is patient-only. Doctor access can be requested during registration, but an admin must approve/grant the Doctor role.

## Features (implemented)

- Patient registration + login (email/password)
- Google sign-in (Google Identity Services) with backend verification
- Cookie-based session check via backend `/api/auth/me`
- Role-based protected routes and dashboard redirects
- Homepage with doctor search and real platform stats/doctors from API
- Doctor listing (search/filter/sort/pagination) and doctor details
- Appointment booking with availability selection
- Stripe Checkout redirect for eligible appointments + success/cancel pages
- Patient/Doctor/Admin dashboards
- Doctor profile create/edit form (name, specialization, fee, experience, qualifications, bio, weekly UTC availability with BD time display)
- Admin management pages for users, doctors, appointments, payments
- Demo doctor badge display (`isDemo`)

## Folder Structure (main)

```text
doctor-client/
  next.config.mjs
  .env.example
  src/
    app/                    # App Router pages
      admin/                # admin dashboard + management pages
      doctor/               # doctor dashboard + appointments
      patient/              # patient dashboard + appointments
      doctors/              # doctor list + details/booking
      payment/              # success/cancel pages
      login/, register/
    components/
      auth/                 # AuthProvider, guards, auth UI
      dashboard/            # dashboard shell/cards
      doctors/              # doctor cards
      appointments/         # status badges
      layout/               # site header
      ui/                   # shared UI components
    lib/                    # api/auth/format/utils
    proxy.js                # optimistic protected-route cookie check
```

## Local Setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Create `.env.local` (do not commit). Example:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
   ```
3. Run dev server
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

## Environment Variables (purpose)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000                                      # Backend base URL used by Next rewrite
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com  # Google Web Client ID
```

## API Connection / Production Note

- Frontend calls same-origin `/api/...` paths (`src/lib/api.js`).
- `next.config.mjs` rewrites `/api/:path*` to `${NEXT_PUBLIC_API_URL}/api/:path*` (fallback `http://localhost:5000`).
- This supports httpOnly cookie auth when frontend (Vercel) and backend (Render) are on different domains.

## Main Pages

- `/` — homepage
- `/register`, `/login` — auth (role cards; real role comes from backend)
- `/doctors`, `/doctors/[id]` — doctor browsing/details/booking
- `/patient/dashboard`, `/patient/appointments`
- `/doctor/dashboard`, `/doctor/appointments`
- `/admin/dashboard`, `/admin/users`, `/admin/doctors`, `/admin/appointments`, `/admin/payments`
- `/payment/success`, `/payment/cancel`

## Stripe and Google Setup (frontend side)

- **Google:** set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to the same Web Client ID configured in backend. Add local/Vercel origins in Google Console.
- **Stripe:** no Stripe secret in frontend. Frontend calls backend to create Checkout session and redirects to Stripe-hosted Checkout; backend webhook verifies payment.

## How to Create First Admin and a Doctor

1. Register a new account on `/register` (patient) or submit a doctor request.
2. Create the first admin manually in MongoDB (`users.role = "admin"`).
3. Admin logs in and opens **Admin > Users** to approve doctor requests / change roles.
4. Doctor logs in and completes the **Doctor Dashboard** profile form.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Notes

- Do not commit `.env` files or secrets.
- No automated frontend unit/integration test script is configured in `package.json`; lint and production build are available.
