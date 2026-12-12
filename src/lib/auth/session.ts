import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import type { UserProfile } from "@/types/crm";

export const SESSION_COOKIE_NAME = "clientdesk_session";
const SESSION_TTL_DAYS = 7;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be set in production.");
  }
  return "clientdesk-dev-fallback-secret-not-for-prod";
}

export function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(rawToken)
    .digest("hex");
}

export function toSafeUserProfile(user: User): UserProfile {
  const validDateFormat =
    user.dateFormat === "yyyy-MM-dd" ||
    user.dateFormat === "dd/MM/yyyy" ||
    user.dateFormat === "MMM d, yyyy"
      ? user.dateFormat
      : "MMM d, yyyy";

  const validPageSize =
    user.defaultPageSize === 20 || user.defaultPageSize === 50
      ? user.defaultPageSize
      : 10;

  return {
    id: user.id,
    email: user.email,
    emailVerified: user.emailVerified ? user.emailVerified.toISOString() : null,
    fullName: user.fullName,
    role: user.role,
    companyName: user.companyName ?? "",
    dateFormat: validDateFormat,
    defaultPageSize: validPageSize,
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function getSessionCookieOptions(expiresAt: Date) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export async function createSession(userId: string): Promise<{
  rawToken: string;
  expiresAt: Date;
}> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function getServerSession(): Promise<{
  sessionId: string;
  user: User;
} | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session) {
    return null;
  }

  if (session.expiresAt <= new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return {
    sessionId: session.id,
    user: session.user,
  };
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return;

  const tokenHash = hashSessionToken(rawToken);
  await prisma.session.deleteMany({
    where: { tokenHash },
  });
}

export type ApiAuthResult =
  | { user: User; sessionId: string; response: null }
  | { user: null; sessionId: null; response: NextResponse };

/**
 * Validates the HTTP-only session cookie on API Route Handlers.
 * Returns a 401 response (and clears any invalid/expired cookie) when unauthenticated.
 */
export async function requireApiAuth(): Promise<ApiAuthResult> {
  const session = await getServerSession();
  if (!session) {
    const res = NextResponse.json(
      { code: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
    res.cookies.delete(SESSION_COOKIE_NAME);
    return { user: null, sessionId: null, response: res };
  }

  return {
    user: session.user,
    sessionId: session.sessionId,
    response: null,
  };
}
