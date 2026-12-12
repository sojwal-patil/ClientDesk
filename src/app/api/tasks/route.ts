import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { taskFormSchema } from "@/lib/validations/crm";
import { serializeTask } from "@/lib/database/serializers";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim();
  const status = searchParams.get("status") ?? "ALL";
  const priority = searchParams.get("priority") ?? "ALL";
  const clientId = searchParams.get("clientId") ?? "";
  const sortDir = searchParams.get("sortDir") === "desc" ? "desc" : "asc";

  const where: Prisma.TaskWhereInput = { ownerId };
  if (clientId) where.clientId = clientId;
  if (status === "TODO" || status === "IN_PROGRESS" || status === "COMPLETED") {
    where.status = status;
  }
  if (priority === "LOW" || priority === "MEDIUM" || priority === "HIGH") {
    where.priority = priority;
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { client: { fullName: { contains: search, mode: "insensitive" } } },
    ];
  }

  const tasks = await prisma.task.findMany({
    where,
    include: { client: { select: { fullName: true } } },
    orderBy: [{ dueDate: sortDir }, { createdAt: "desc" }],
  });

  return NextResponse.json(tasks.map(serializeTask));
}

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;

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

  // Verify the target client exists AND belongs to the authenticated user
  const client = await prisma.client.findFirst({
    where: { id: data.clientId, ownerId },
  });
  if (!client) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Selected client does not exist." },
      { status: 404 }
    );
  }

  const now = new Date();
  const task = await prisma.$transaction(async (tx) => {
    const created = await tx.task.create({
      data: {
        ownerId,
        clientId: client.id,
        title: data.title,
        description: data.description || null,
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        completedAt: data.status === "COMPLETED" ? now : null,
      },
      include: { client: { select: { fullName: true } } },
    });

    await tx.activity.create({
      data: {
        ownerId,
        clientId: client.id,
        clientName: client.fullName,
        type: created.status === "COMPLETED" ? "TASK_COMPLETED" : "TASK_CREATED",
        description: `Created task "${created.title}" for ${client.fullName} (${created.priority} priority).`,
      },
    });

    return created;
  });

  return NextResponse.json(serializeTask(task), { status: 201 });
}
