import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth, toSafeUserProfile } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { userProfileFormSchema } from "@/lib/validations/crm";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;

  return NextResponse.json(toSafeUserProfile(auth.user));
}

export async function PATCH(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;

  const { data: body, errorResponse } = await parseJsonBody(request, 16 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = userProfileFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid profile data.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const normalizedEmail = data.email.trim().toLowerCase();

  if (normalizedEmail !== auth.user.email) {
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing && existing.id !== auth.user.id) {
      return NextResponse.json(
        {
          code: "DUPLICATE_EMAIL",
          message: "Another account already uses this email address.",
        },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      fullName: data.fullName,
      email: normalizedEmail,
      role: data.role,
      companyName: data.companyName || null,
      dateFormat: data.dateFormat,
      defaultPageSize: data.defaultPageSize,
    },
  });

  return NextResponse.json(toSafeUserProfile(updated));
}
