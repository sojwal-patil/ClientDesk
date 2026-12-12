import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { requireApiAuth } from "@/lib/auth/session";
import { serializeActivity, serializeTask } from "@/lib/database/serializers";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;
  const ownerId = auth.user.id;

  const [clientsByStatus, pendingTasksCount, openTasks, recentActivities] =
    await Promise.all([
      prisma.client.groupBy({
        by: ["status"],
        where: { ownerId },
        _count: { status: true },
      }),
      prisma.task.count({
        where: { ownerId, status: { not: "COMPLETED" } },
      }),
      prisma.task.findMany({
        where: { ownerId, status: { not: "COMPLETED" } },
        include: { client: { select: { fullName: true } } },
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      }),
      prisma.activity.findMany({
        where: { ownerId },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  const counts = { LEAD: 0, ACTIVE: 0, INACTIVE: 0 };
  for (const row of clientsByStatus) {
    counts[row.status] = row._count.status;
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const overdueTasksCount = openTasks.filter(
    (t) => t.dueDate !== null && t.dueDate < todayStart
  ).length;

  const upcomingFollowUps = openTasks
    .filter((t) => t.dueDate !== null)
    .slice(0, 6)
    .map(serializeTask);

  return NextResponse.json({
    totalClients: counts.LEAD + counts.ACTIVE + counts.INACTIVE,
    activeClients: counts.ACTIVE,
    newLeads: counts.LEAD,
    inactiveClients: counts.INACTIVE,
    pendingTasks: pendingTasksCount,
    overdueTasksCount,
    upcomingFollowUps,
    recentActivity: recentActivities.map(serializeActivity),
    statusDistribution: counts,
  });
}
