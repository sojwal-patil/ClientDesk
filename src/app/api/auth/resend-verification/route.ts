import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { resendVerificationSchema } from "@/lib/validations/auth";
import {
  checkAuthRateLimit,
  checkDoublingCooldown,
  getClientIp,
} from "@/lib/auth/rateLimit";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import {
  createAndSendVerificationEmail,
  resolveAppOrigin,
} from "@/lib/auth/email";

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const { data: body, errorResponse } = await parseJsonBody(request, 4 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = resendVerificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "VALIDATION_ERROR", message: "Enter a valid email address." },
      { status: 400 }
    );
  }

  const { email } = parsed.data;
  const ip = getClientIp(request);
  const ipRate = await checkAuthRateLimit(`resend-ip:${ip}`, 10, 15 * 60 * 1000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many verification requests. Please wait before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipRate.retryAfterSeconds) },
      }
    );
  }
  const rate = await checkAuthRateLimit(`resend:${ip}:${email}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many verification requests. Please wait before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.emailVerified) {
    const cooldown = await checkDoublingCooldown(`resend-cooldown:${email}`, 60);
    if (!cooldown.allowed) {
      return NextResponse.json(
        {
          code: "COOLDOWN_ACTIVE",
          message: `Please wait ${cooldown.retryAfterSeconds}s before requesting another verification email.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(cooldown.retryAfterSeconds) },
        }
      );
    }

    try {
      await createAndSendVerificationEmail({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        appOrigin: resolveAppOrigin(request),
      });
    } catch {
      return NextResponse.json(
        {
          code: "EMAIL_DELIVERY_ERROR",
          message: "Unable to send verification email right now.",
        },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    {
      ok: true,
      message:
        "If an unverified account exists for that email, a new verification link has been sent.",
    },
    { status: 200 }
  );
}
