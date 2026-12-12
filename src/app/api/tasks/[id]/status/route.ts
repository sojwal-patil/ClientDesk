import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { taskStatusSchema } from "@/lib/validations/crm";
import { serializeTask } from "@/lib/database/serializers";

const statusBodySchema = z.object({ status: taskStatusSchema });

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

  const parsed = statusBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "VALIDATION_ERROR", message: "Invalid task status." },
      { status: 400 }
    );
  }

  const nextStatus = parsed.data.status;
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.task.update({
      where: { id },
      data: {
        status: nextStatus,
        completedAt:
          nextStatus === "COMPLETED" ? existing.completedAt ?? new Date() : null,
      },
      include: { client: { select: { fullName: true } } },
    });

    await tx.activity.create({
      data: {
        ownerId,
        clientId: existing.clientId,
        clientName: existing.client.fullName,
        type: nextStatus === "COMPLETED" ? "TASK_COMPLETED" : "TASK_UPDATED",
        description:
          nextStatus === "COMPLETED"
            ? `Completed task "${row.title}" for ${existing.client.fullName}.`
            : `Changed status of "${row.title}" to ${nextStatus.replace("_", " ")}.`,
      },
    });

    return row;
  });

  return NextResponse.json(serializeTask(updated));
}
