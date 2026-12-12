import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "clientdesk_session";

const PROTECTED_PREFIXES = [
  "/overview",
  "/clients",
  "/tasks",
  "/activity",
  "/settings",
];

const AUTH_ROUTES = ["/login", "/register", "/verify-email"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_ROUTES.includes(pathname) && hasSessionCookie) {
    // Full database validation still runs in (auth)/layout.tsx;
    // this avoids unnecessary render when a valid cookie is present.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/overview/:path*",
    "/clients/:path*",
    "/tasks/:path*",
    "/activity/:path*",
    "/settings/:path*",
    "/login",
    "/register",
    "/verify-email",
  ],
};
