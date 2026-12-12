import { NextResponse } from "next/server";
import { destroyCurrentSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  await destroyCurrentSession();
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
