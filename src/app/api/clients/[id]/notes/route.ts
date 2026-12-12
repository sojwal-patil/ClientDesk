import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { noteFormSchema } from "@/lib/validations/crm";
import { serializeNote } from "@/lib/database/serializers";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;
  const { id: clientId } = await context.params;

  const client = await prisma.client.findFirst({
    where: { id: clientId, ownerId },
  });
  if (!client) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Client not found." },
      { status: 404 }
    );
  }

  const { data: body, errorResponse } = await parseJsonBody(request, 16 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = noteFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid note.",
      },
      { status: 400 }
    );
  }

  const note = await prisma.$transaction(async (tx) => {
    const created = await tx.note.create({
      data: {
        ownerId,
        clientId,
        content: parsed.data.content,
      },
    });

    const preview = created.content.slice(0, 80);
    await tx.activity.create({
      data: {
        ownerId,
        clientId,
        clientName: client.fullName,
        type: "NOTE_ADDED",
        description: `Added a note for ${client.fullName}: "${preview}${created.content.length > 80 ? "..." : ""}"`,
      },
    });

    return created;
  });

  return NextResponse.json(serializeNote(note), { status: 201 });
}
