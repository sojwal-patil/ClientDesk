import crypto from "crypto";
import { prisma } from "@/lib/database/prisma";
import { hashSessionToken } from "@/lib/auth/session";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export function isEmailVerificationRequired(): boolean {
  return process.env.REQUIRE_EMAIL_VERIFICATION !== "false";
}

export function resolveAppOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin) return origin;
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ??
    request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    (process.env.NODE_ENV === "production" ? "https" : "http");
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function createAndSendVerificationEmail(params: {
  userId: string;
  email: string;
  fullName: string;
  appOrigin: string;
}): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

  await prisma.$transaction([
    prisma.emailVerificationToken.deleteMany({
      where: { userId: params.userId },
    }),
    prisma.emailVerificationToken.create({
      data: {
        tokenHash,
        userId: params.userId,
        expiresAt,
      },
    }),
  ]);

  const verifyUrl = `${params.appOrigin}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const emailFrom = process.env.EMAIL_FROM?.trim() || "ClientDesk <onboarding@resend.dev>";

  if (resendApiKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [params.email],
        subject: "Verify your ClientDesk email address",
        html: `
          <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a;">
            <h2 style="font-size: 18px; margin-bottom: 12px;">Verify your email address</h2>
            <p style="font-size: 14px; line-height: 1.5; color: #475569;">
              Hi ${escapeHtml(params.fullName)}, please confirm your email address to activate your ClientDesk account.
            </p>
            <p style="margin: 24px 0;">
              <a href="${verifyUrl}" style="background-color: #4f46e5; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600;">
                Verify Email
              </a>
            </p>
            <p style="font-size: 12px; color: #64748b;">
              This link expires in 24 hours. If you did not create a ClientDesk account, you can ignore this email.
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      throw new Error(`Email provider rejected verification email (${res.status}).`);
    }
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(
      `[ClientDesk Dev] Email verification link for ${params.email}: ${verifyUrl}`
    );
    return;
  }

  throw new Error(
    "RESEND_API_KEY is not configured. Email verification cannot be sent in production."
  );
}
