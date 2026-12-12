import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { taskFormSchema } from "@/lib/validations/crm";
import { serializeTask } from "@/lib/database/serializers";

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

  const existing = await prisma.task.findFirst({
    where: { id, ownerId },
  });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Task not found." },
      { status: 404 }
    );
  }

  const { data: body, errorResponse } = await parseJsonBody(request);
  if (errorResponse) return errorResponse;

  const parsed = taskFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid task data.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const client = await prisma.client.findFirst({
    where: { id: data.clientId, ownerId },
  });
  if (!client) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Selected client does not exist." },
      { status: 404 }
    );
  }

  const completedAt =
    data.status === "COMPLETED" ? existing.completedAt ?? new Date() : null;

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.task.update({
      where: { id },
      data: {
        clientId: client.id,
        title: data.title,
        description: data.description || null,
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        completedAt,
      },
      include: { client: { select: { fullName: true } } },
    });

    const justCompleted =
      existing.status !== "COMPLETED" && row.status === "COMPLETED";

    await tx.activity.create({
      data: {
        ownerId,
        clientId: client.id,
        clientName: client.fullName,
        type: justCompleted ? "TASK_COMPLETED" : "TASK_UPDATED",
        description: justCompleted
          ? `Completed task "${row.title}" for ${client.fullName}.`
          : `Updated task "${row.title}" for ${client.fullName}.`,
      },
    });

    return row;
  });

  return NextResponse.json(serializeTask(updated));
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

  const existing = await prisma.task.findFirst({
    where: { id, ownerId },
    include: { client: { select: { fullName: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Task not found." },
      { status: 404 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.delete({ where: { id } });
    await tx.activity.create({
      data: {
        ownerId,
        clientId: existing.clientId,
        clientName: existing.client.fullName,
        type: "TASK_DELETED",
        description: `Deleted task "${existing.title}" (${existing.client.fullName}).`,
      },
    });
  });

  return new NextResponse(null, { status: 204 });
}
