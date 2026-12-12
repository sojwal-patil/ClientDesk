import { NextResponse } from "next/server";
import type { ActivityType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { serializeActivity } from "@/lib/database/serializers";

const VALID_ACTIVITY_TYPES = new Set<ActivityType>([
  "CLIENT_CREATED",
  "CLIENT_UPDATED",
  "CLIENT_DELETED",
  "TASK_CREATED",
  "TASK_UPDATED",
  "TASK_COMPLETED",
  "TASK_DELETED",
  "NOTE_ADDED",
  "NOTE_DELETED",
]);

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim();
  const typeParam = searchParams.get("type") ?? "ALL";
  const clientId = searchParams.get("clientId") ?? "";

  const where: Prisma.ActivityWhereInput = { ownerId };
  if (clientId) where.clientId = clientId;
  if (typeParam !== "ALL" && VALID_ACTIVITY_TYPES.has(typeParam as ActivityType)) {
    where.type = typeParam as ActivityType;
  }
  if (search) {
    where.OR = [
      { description: { contains: search, mode: "insensitive" } },
      { clientName: { contains: search, mode: "insensitive" } },
    ];
  }

  const activities = await prisma.activity.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(activities.map(serializeActivity));
}
