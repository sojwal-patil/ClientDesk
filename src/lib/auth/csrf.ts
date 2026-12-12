import { NextResponse } from "next/server";

/**
 * Verifies same-origin for state-changing HTTP requests to mitigate CSRF.
 * Complements SameSite=Lax HTTP-only session cookies.
 */
export function verifyCsrfOrigin(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return NextResponse.json(
      { code: "CSRF_FORBIDDEN", message: "Cross-site request rejected." },
      { status: 403 }
    );
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ??
    request.headers.get("host");
  if (!host) {
    return NextResponse.json(
      { code: "CSRF_FORBIDDEN", message: "Missing host header." },
      { status: 403 }
    );
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return NextResponse.json(
          { code: "CSRF_FORBIDDEN", message: "Cross-origin request rejected." },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json(
        { code: "CSRF_FORBIDDEN", message: "Invalid origin header." },
        { status: 403 }
      );
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refererHost = new URL(referer).host;
      if (refererHost !== host) {
        return NextResponse.json(
          { code: "CSRF_FORBIDDEN", message: "Cross-origin referer rejected." },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json(
        { code: "CSRF_FORBIDDEN", message: "Invalid referer header." },
        { status: 403 }
      );
    }
  }

  return NextResponse.json(
    {
      code: "CSRF_FORBIDDEN",
      message: "Missing origin or referer header on state-changing request.",
    },
    { status: 403 }
  );
}
