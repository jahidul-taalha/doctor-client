# MediBridge (Frontend)

Frontend for **MediBridge**, a healthcare appointment and management platform.

- **Live frontend:** https://medibridge-lac-pi.vercel.app
- **Live backend:** https://medibridge-server-i36k.onrender.com
- **Frontend repo:** https://github.com/jahidul-taalha/doctor-client
- **Backend repo:** https://github.com/jahidul-taalha/Doctor-Server

## Overview

MediBridge is a Next.js web app for patients, doctors, and admins. It connects to the MediBridge Express/MongoDB backend for authentication, doctor discovery, appointment booking, Stripe payments, and role-based dashboards.

## Roles

- **Patient:** register/login, browse doctors, book appointments, pay eligible pending appointments, view own dashboard/appointments/payment history.
- **Doctor:** create/edit own doctor profile, view dashboard stats, review own appointments, approve/decline/complete appointments by allowed rules.
- **Admin:** view platform stats, manage users (role/block), manage doctors, manage appointments, view payment records.

Public registration is **patient-only**. Doctors register as patients first, then an admin grants the Doctor role.

## Features (implemented in code)

- Patient registration and login (email/password).
- Google sign-in (Google Identity Services) using backend verification.
- Cookie-based session handling with backend `/api/auth/me` verification.
- Role-based protected routes and dashboard redirects.
- Public homepage with doctor search entry and real platform stats/doctors from API.
- Doctor listing (search/filter/sort/pagination) and doctor details page.
- Appointment booking flow with availability selection.
- Stripe Checkout redirect for eligible appointments and success/cancel pages.
- Patient, doctor, and admin dashboards.
- Doctor profile create/edit form (name, specialization, fee, experience, qualifications, bio, weekly availability).
- Admin management pages for users, doctors, appointments, and payments.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- shadcn/ui + Base UI components
- Lucide icons

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Create `.env.local` in `doctor-client` (do not commit it). Example:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
```

### 3. Run development server
```bash
npm run dev
```

Open http://localhost:3000

## Environment Variables (names only)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
```

## API / Deployment Note

- The frontend calls same-origin `/api/...` paths.
- `next.config.mjs` rewrites `/api/:path*` to `${NEXT_PUBLIC_API_URL}/api/:path*` (fallback `http://localhost:5000`).
- This keeps auth cookies working when frontend and backend are on different domains in production (Vercel + Render).

## Main Pages

- `/` — homepage
- `/register`, `/login` — auth
- `/doctors`, `/doctors/[id]` — doctor browsing/details/booking
- `/patient/dashboard`, `/patient/appointments` — patient workspace
- `/doctor/dashboard`, `/doctor/appointments` — doctor workspace
- `/admin/dashboard`, `/admin/users`, `/admin/doctors`, `/admin/appointments`, `/admin/payments` — admin workspace
- `/payment/success`, `/payment/cancel` — Stripe return pages

## How to Create the First Admin and a Doctor

1. Register a new account on `/register` (this creates a **patient** account).
2. Create the first admin manually in MongoDB (`users` collection): set the user's `role` to `"admin"`.
3. Log in as admin and open **Admin > Users**.
4. For a doctor account: register that person as a patient first, then change their role to `doctor` in Admin > Users.
5. The doctor logs in and completes the **Doctor Dashboard** profile form (specialization, fee, availability, etc.).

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
