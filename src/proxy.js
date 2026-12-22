import { NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "medibridge_token";

/**
 * Optimistic, UX-only redirect when the HTTP-only session cookie is absent.
 * The backend (/api/auth/me) remains the real verification and authorization boundary.
 */
export function proxy(request) {
  const hasSessionCookie = Boolean(request.cookies.get(AUTH_COOKIE_NAME)?.value);

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`
    );

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/patient/:path*",
    "/doctor/:path*",
    "/admin/:path*",
  ],
};
