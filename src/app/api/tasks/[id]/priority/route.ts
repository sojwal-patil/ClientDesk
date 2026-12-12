import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { taskPrioritySchema } from "@/lib/validations/crm";
import { serializeTask } from "@/lib/database/serializers";

const priorityBodySchema = z.object({ priority: taskPrioritySchema });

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
    include: { client: { select: { fullName: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Task not found." },
      { status: 404 }
    );
  }

  const { data: body, errorResponse } = await parseJsonBody(request, 4 * 1024);
  if (errorResponse) return errorResponse;

  const parsed = priorityBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "VALIDATION_ERROR", message: "Invalid task priority." },
      { status: 400 }
    );
  }

  const nextPriority = parsed.data.priority;
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.task.update({
      where: { id },
      data: { priority: nextPriority },
      include: { client: { select: { fullName: true } } },
    });

    await tx.activity.create({
      data: {
        ownerId,
        clientId: existing.clientId,
        clientName: existing.client.fullName,
        type: "TASK_UPDATED",
        description: `Set priority of "${row.title}" to ${nextPriority}.`,
      },
    });

    return row;
  });

  return NextResponse.json(serializeTask(updated));
}
