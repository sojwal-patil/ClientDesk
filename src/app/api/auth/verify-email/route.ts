import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { verifyEmailSchema } from "@/lib/validations/auth";
import { hashSessionToken } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const { data: body, errorResponse } = await parseJsonBody(request, 4 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = verifyEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "INVALID_TOKEN", message: "Invalid verification token." },
      { status: 400 }
    );
  }

  const tokenHash = hashSessionToken(parsed.data.token);
  const record = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
  });

  if (!record || record.expiresAt <= new Date()) {
    if (record) {
      await prisma.emailVerificationToken
        .delete({ where: { id: record.id } })
        .catch(() => {});
    }
    return NextResponse.json(
      {
        code: "TOKEN_EXPIRED_OR_INVALID",
        message: "This verification link is invalid or has expired.",
      },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: new Date() },
    }),
    prisma.emailVerificationToken.deleteMany({
      where: { userId: record.userId },
    }),
  ]);

  return NextResponse.json(
    { ok: true, message: "Email verified successfully. You can now sign in." },
    { status: 200 }
  );
}
