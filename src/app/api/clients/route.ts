import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";
import { parseJsonBody } from "@/lib/auth/request";
import { clientFormSchema } from "@/lib/validations/crm";
import { serializeClient } from "@/lib/database/serializers";

const ALLOWED_SORT_FIELDS = new Set([
  "fullName",
  "company",
  "status",
  "createdAt",
  "updatedAt",
]);

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim();
  const status = searchParams.get("status") ?? "ALL";
  const sortByParam = searchParams.get("sortBy") ?? "updatedAt";
  const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";
  const pageParam = Number(searchParams.get("page") ?? "1");
  const pageSizeParam = Number(
    searchParams.get("pageSize") ?? String(auth.user.defaultPageSize || 10)
  );

  const sortBy = ALLOWED_SORT_FIELDS.has(sortByParam) ? sortByParam : "updatedAt";
  const pageSize = Math.min(200, Math.max(1, Number.isFinite(pageSizeParam) ? pageSizeParam : 10));

  const where: Prisma.ClientWhereInput = { ownerId };
  if (status === "LEAD" || status === "ACTIVE" || status === "INACTIVE") {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { company: { contains: search, mode: "insensitive" } },
    ];
  }

  const total = await prisma.client.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(
    Math.max(1, Number.isFinite(pageParam) ? pageParam : 1),
    totalPages
  );

  const items = await prisma.client.findMany({
    where,
    orderBy: { [sortBy]: sortDir },
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return NextResponse.json({
    items: items.map(serializeClient),
    total,
    page,
    pageSize,
    totalPages,
  });
}

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;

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

  const existing = await prisma.client.findUnique({
    where: {
      ownerId_email: {
        ownerId,
        email: normalizedEmail,
      },
    },
  });
  if (existing) {
    return NextResponse.json(
      {
        code: "DUPLICATE_EMAIL",
        message: `A client with email "${data.email}" already exists.`,
      },
      { status: 409 }
    );
  }

  const client = await prisma.$transaction(async (tx) => {
    const created = await tx.client.create({
      data: {
        ownerId,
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

    await tx.activity.create({
      data: {
        ownerId,
        clientId: created.id,
        clientName: created.fullName,
        type: "CLIENT_CREATED",
        description: `Added client ${created.fullName}${created.company ? ` (${created.company})` : ""} as ${created.status}.`,
      },
    });

    return created;
  });

  return NextResponse.json(serializeClient(client), { status: 201 });
}
