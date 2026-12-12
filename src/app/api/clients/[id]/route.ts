import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { clientFormSchema } from "@/lib/validations/crm";
import {
  serializeActivity,
  serializeClient,
  serializeNote,
  serializeTask,
} from "@/lib/database/serializers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;
  const { id } = await context.params;

  const client = await prisma.client.findFirst({
    where: { id, ownerId },
  });

  if (!client) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Client not found." },
      { status: 404 }
    );
  }

  const [tasks, notes, activities] = await Promise.all([
    prisma.task.findMany({
      where: { clientId: id, ownerId },
      include: { client: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.note.findMany({
      where: { clientId: id, ownerId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.activity.findMany({
      where: { clientId: id, ownerId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    client: serializeClient(client),
    tasks: tasks.map(serializeTask),
    notes: notes.map(serializeNote),
    activities: activities.map(serializeActivity),
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;
  const { id } = await context.params;

  const existing = await prisma.client.findFirst({
    where: { id, ownerId },
  });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Client not found." },
      { status: 404 }
    );
  }

  const { data: body, errorResponse } = await parseJsonBody(request);
  if (errorResponse) return errorResponse;

  const parsed = clientFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid client data.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const normalizedEmail = data.email.trim().toLowerCase();

  const duplicate = await prisma.client.findFirst({
    where: {
      ownerId,
      email: normalizedEmail,
      id: { not: id },
    },
  });
  if (duplicate) {
    return NextResponse.json(
      {
        code: "DUPLICATE_EMAIL",
        message: `Another client already uses "${data.email}".`,
      },
      { status: 409 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.client.update({
      where: { id },
      data: {
        fullName: data.fullName,
        email: normalizedEmail,
        phone: data.phone || null,
        company: data.company || null,
        jobTitle: data.jobTitle || null,
        status: data.status,
        source: data.source || null,
        notes: data.notes || null,
      },
    });

    const statusChanged = existing.status !== row.status;
    await tx.activity.create({
      data: {
        ownerId,
        clientId: row.id,
        clientName: row.fullName,
        type: "CLIENT_UPDATED",
        description: statusChanged
          ? `Updated ${row.fullName} (status changed from ${existing.status} to ${row.status}).`
          : `Updated client details for ${row.fullName}.`,
      },
    });

    return row;
  });

  return NextResponse.json(serializeClient(updated));
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;
  const { id } = await context.params;

  const existing = await prisma.client.findFirst({
    where: { id, ownerId },
  });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Client not found." },
      { status: 404 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.client.delete({ where: { id } });
    await tx.activity.create({
      data: {
        ownerId,
        clientId: null,
        clientName: existing.fullName,
        type: "CLIENT_DELETED",
        description: `Deleted client ${existing.fullName} and associated records.`,
      },
    });
  });

  return new NextResponse(null, { status: 204 });
}
