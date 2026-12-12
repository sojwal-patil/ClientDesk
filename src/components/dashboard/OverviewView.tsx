"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  ArrowRight,
  CheckSquare,
  Clock,
  Plus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, TaskPriorityBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { clientdeskService } from "@/lib/services/clientdeskService";
import { getErrorMessage } from "@/lib/services/errors";
import { formatDate, formatRelativeTime, isTaskOverdue } from "@/lib/utils/cn";
import { useUserProfile } from "@/components/layout/UserProfileContext";
import type { DashboardSummary } from "@/types/crm";

export function OverviewView() {
  const { profile } = useUserProfile();
  const [summary, setSummary] = React.useState<DashboardSummary | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [clientModalOpen, setClientModalOpen] = React.useState(false);

  const loadSummary = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clientdeskService.getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load dashboard summary."));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const stats = [
    {
      label: "Total clients",
      value: summary?.totalClients ?? 0,
      href: "/clients",
    },
    {
      label: "Active clients",
      value: summary?.activeClients ?? 0,
      href: "/clients",
    },
    {
      label: "New leads",
      value: summary?.newLeads ?? 0,
      href: "/clients",
    },
    {
      label: "Pending tasks",
      value: summary?.pendingTasks ?? 0,
      sublabel:
        summary && summary.overdueTasksCount > 0
          ? `${summary.overdueTasksCount} overdue`
          : undefined,
      href: "/tasks",
    },
  ];

  const totalForChart = summary?.totalClients ?? 0;
  const distributionRows = [
    {
      label: "Active",
      count: summary?.statusDistribution.ACTIVE ?? 0,
      barClass: "bg-emerald-600",
      dotClass: "bg-emerald-600",
    },
    {
      label: "Lead",
      count: summary?.statusDistribution.LEAD ?? 0,
      barClass: "bg-indigo-600",
      dotClass: "bg-indigo-600",
    },
    {
      label: "Inactive",
      count: summary?.statusDistribution.INACTIVE ?? 0,
      barClass: "bg-slate-400",
      dotClass: "bg-slate-400",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Client pipeline, pending follow-ups, and recent workspace activity"
        action={
          <Button onClick={() => setClientModalOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Add client
          </Button>
        }
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group block">
            <Card className="p-5 transition-colors group-hover:border-slate-300">
              <span className="block text-xs font-medium text-slate-500">
                {stat.label}
              </span>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="text-3xl font-medium tabular-nums text-slate-900">
                  {loading && !summary ? "—" : stat.value}
                </p>
                {stat.sublabel && (
                  <span className="text-xs font-medium tabular-nums text-rose-600">
                    {stat.sublabel}
                  </span>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Main Dashboard Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Client Status Distribution</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500">
                Breakdown across current client records
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {totalForChart === 0 ? (
              <EmptyState
                icon={Users}
                title="No client data yet"
                description="Add clients to see how your pipeline is distributed."
                className="border-0 px-2 py-8"
              />
            ) : (
              <div className="space-y-5">
                <div
                  className="flex h-2.5 w-full overflow-hidden rounded-md bg-slate-100 gap-0.5"
                  aria-label="Client status distribution bar"
                >
                  {distributionRows.map((row) => {
                    if (row.count === 0) return null;
                    const widthPct = (row.count / totalForChart) * 100;
                    return (
                      <div
                        key={row.label}
                        className={`h-full transition-[width] ${row.barClass}`}
                        style={{ width: `${widthPct}%` }}
                        title={`${row.label}: ${row.count}`}
                      />
                    );
                  })}
                </div>

                <ul className="divide-y divide-slate-100">
                  {distributionRows.map((row) => {
                    const pct = Math.round((row.count / totalForChart) * 100);
                    return (
                      <li
                        key={row.label}
                        className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${row.dotClass}`}
                            aria-hidden="true"
                          />
                          {row.label}
                        </span>
                        <span className="tabular-nums text-slate-500">
                          <span className="font-medium text-slate-900">{row.count}</span>{" "}
                          ({pct}%)
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Follow-ups */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Upcoming Follow-ups</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500">
                Open tasks ordered by due date
              </p>
            </div>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {!summary || summary.upcomingFollowUps.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title="No pending follow-ups"
                description="Create a task when you need to schedule a client follow-up."
                className="border-0 px-2 py-8"
                action={
                  <Link href="/tasks">
                    <Button variant="outline" size="sm">
                      Go to Tasks
                    </Button>
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {summary.upcomingFollowUps.map((task) => {
                  const overdue = isTaskOverdue(task);
                  return (
                    <li
                      key={task.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-slate-900">
                            {task.title}
                          </span>
                          {overdue && <Badge tone="rose">Overdue</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Client:{" "}
                          <Link
                            href={`/clients/${task.clientId}`}
                            className="font-medium text-indigo-600 hover:underline"
                          >
                            {task.clientName}
                          </Link>
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <TaskPriorityBadge priority={task.priority} />
                        <span
                          className={
                            overdue
                              ? "inline-flex items-center gap-1 text-xs font-medium text-rose-600"
                              : "inline-flex items-center gap-1 text-xs text-slate-500"
                          }
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {formatDate(task.dueDate, profile?.dateFormat)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="mt-6">
        <CardHeader>
          <div>
            <CardTitle>Recent Client Activity</CardTitle>
            <p className="mt-0.5 text-xs text-slate-500">
              Latest updates generated by your actions
            </p>
          </div>
          <Link
            href="/activity"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Full timeline
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent>
          {!summary || summary.recentActivity.length === 0 ? (
            <EmptyState
              icon={ActivityIcon}
              title="No recent activity"
              description="Activity entries appear automatically as you add clients, update records, add notes, or complete tasks."
              className="border-0 px-2 py-8"
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">{item.description}</p>
                    {item.clientId && item.clientName && (
                      <Link
                        href={`/clients/${item.clientId}`}
                        className="mt-0.5 inline-block text-xs font-medium text-indigo-600 hover:underline"
                      >
                        {item.clientName}
                      </Link>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ClientFormModal
        open={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        onSuccess={() => {
          void loadSummary();
        }}
      />
    </div>
  );
}
