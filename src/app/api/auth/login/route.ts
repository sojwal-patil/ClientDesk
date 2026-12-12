import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  destroyCurrentSession,
  getSessionCookieOptions,
  toSafeUserProfile,
} from "@/lib/auth/session";
import { checkAuthRateLimit, getClientIp } from "@/lib/auth/rateLimit";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { isEmailVerificationRequired } from "@/lib/auth/email";
import { verifyTurnstileToken } from "@/lib/auth/turnstile";

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const { data: body, errorResponse } = await parseJsonBody(request, 8 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
      },
      { status: 400 }
    );
  }

  const { email, password, turnstileToken } = parsed.data;
  const ip = getClientIp(request);
  const turnstileOk = await verifyTurnstileToken({
    token: turnstileToken,
    expectedAction: "login",
    clientIp: ip,
  });
  if (!turnstileOk) {
    return NextResponse.json(
      {
        code: "BOT_VERIFICATION_FAILED",
        message: "Bot verification failed. Please retry the security check.",
      },
      { status: 403 }
    );
  }
  const ipRate = await checkAuthRateLimit(`login-ip:${ip}`, 25, 15 * 60 * 1000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many login attempts from this network. Please wait before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipRate.retryAfterSeconds) },
      }
    );
  }
  const rate = await checkAuthRateLimit(`login:${ip}:${email}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many login attempts. Please wait before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json(
      {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      },
      { status: 401 }
    );
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  if (!passwordValid) {
    return NextResponse.json(
      {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      },
      { status: 401 }
    );
  }

  if (isEmailVerificationRequired() && !user.emailVerified) {
    return NextResponse.json(
      {
        code: "EMAIL_NOT_VERIFIED",
        message:
          "Please verify your email address before signing in. Check your inbox or request a new verification link.",
      },
      { status: 403 }
    );
  }

  await destroyCurrentSession();
  const { rawToken, expiresAt } = await createSession(user.id);
  const response = NextResponse.json(
    { user: toSafeUserProfile(user) },
    { status: 200 }
  );
  response.cookies.set({
    ...getSessionCookieOptions(expiresAt),
    value: rawToken,
  });

  return response;
}
