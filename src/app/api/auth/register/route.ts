import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { registerSchema } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/auth/password";
import {
  createSession,
  destroyCurrentSession,
  getSessionCookieOptions,
  toSafeUserProfile,
} from "@/lib/auth/session";
import { checkAuthRateLimit, getClientIp } from "@/lib/auth/rateLimit";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { verifyTurnstileToken } from "@/lib/auth/turnstile";
import {
  createAndSendVerificationEmail,
  isEmailVerificationRequired,
  resolveAppOrigin,
} from "@/lib/auth/email";

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rate = await checkAuthRateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many registration attempts. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const { data: body, errorResponse } = await parseJsonBody(request, 8 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid registration input.",
      },
      { status: 400 }
    );
  }

  const { fullName, email, password, turnstileToken } = parsed.data;

  const turnstileOk = await verifyTurnstileToken({
    token: turnstileToken,
    expectedAction: "signup",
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

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      {
        code: "DUPLICATE_EMAIL",
        message: "An account with this email address already exists.",
      },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);

  const requireVerification = isEmailVerificationRequired();

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      emailVerified: requireVerification ? null : new Date(),
      companyName: `${fullName.split(" ")[0] ?? "My"}'s Workspace`,
    },
  });

  if (requireVerification) {
    try {
      await createAndSendVerificationEmail({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        appOrigin: resolveAppOrigin(request),
      });
    } catch {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
      return NextResponse.json(
        {
          code: "EMAIL_DELIVERY_ERROR",
          message: "Unable to send verification email. Please try again later.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        requiresVerification: true,
        email: user.email,
        message:
          "Account created. Please check your email to verify your address before signing in.",
      },
      { status: 201 }
    );
  }

  await destroyCurrentSession();
  const { rawToken, expiresAt } = await createSession(user.id);
  const response = NextResponse.json(
    {
      requiresVerification: false,
      email: user.email,
      user: toSafeUserProfile(user),
      message: "Account created successfully.",
    },
    { status: 201 }
  );
  response.cookies.set({
    ...getSessionCookieOptions(expiresAt),
    value: rawToken,
  });
  return response;
}
