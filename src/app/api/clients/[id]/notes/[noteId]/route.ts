import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string; noteId: string }> }
) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;
  const { id: clientId, noteId } = await context.params;

  const note = await prisma.note.findFirst({
    where: { id: noteId, clientId, ownerId },
    include: { client: { select: { fullName: true } } },
  });

  if (!note) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Note not found." },
      { status: 404 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.note.delete({ where: { id: noteId } });
    await tx.activity.create({
      data: {
        ownerId,
        clientId,
        clientName: note.client.fullName,
        type: "NOTE_DELETED",
        description: `Removed a note from ${note.client.fullName}.`,
      },
    });
  });

  return new NextResponse(null, { status: 204 });
}
