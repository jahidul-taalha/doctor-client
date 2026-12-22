This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Authentication

This client talks to the MediBridge backend (`Doctor-Server`) for authentication:

- `POST /api/auth/register` — public patient registration
- `POST /api/auth/login` — sets the HTTP-only `medibridge_token` cookie
- `POST /api/auth/google` — exchanges a verified Google ID credential for the same HTTP-only cookie
- `GET /api/auth/me` — verifies the session and returns the current user/role
- `POST /api/auth/logout` — clears the backend cookie

The backend API base URL defaults to `http://localhost:5000`. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in a local `.env.local` (see `.env.example`). `NEXT_PUBLIC_GOOGLE_CLIENT_ID` must match `GOOGLE_CLIENT_ID` on the backend. JWTs and Google ID tokens are never stored in browser storage; the backend remains the authority for authentication and authorization.

You can start editing the page by modifying `src/app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
