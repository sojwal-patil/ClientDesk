"use client";

import * as React from "react";
import Link from "next/link";
import { Activity as ActivityIcon, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { clientdeskService } from "@/lib/services/clientdeskService";
import { getErrorMessage } from "@/lib/services/errors";
import { formatDateTime, formatRelativeTime } from "@/lib/utils/cn";
import type { Activity, ActivityType } from "@/types/crm";

const ACTIVITY_LABELS: Record<ActivityType, { label: string; tone: BadgeTone }> = {
  CLIENT_CREATED: { label: "Client created", tone: "indigo" },
  CLIENT_UPDATED: { label: "Client updated", tone: "neutral" },
  CLIENT_DELETED: { label: "Client deleted", tone: "rose" },
  TASK_CREATED: { label: "Task created", tone: "indigo" },
  TASK_UPDATED: { label: "Task updated", tone: "amber" },
  TASK_COMPLETED: { label: "Task completed", tone: "emerald" },
  TASK_DELETED: { label: "Task deleted", tone: "rose" },
  NOTE_ADDED: { label: "Note added", tone: "indigo" },
  NOTE_DELETED: { label: "Note deleted", tone: "slate" },
};

export function ActivityView() {
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<ActivityType | "ALL">("ALL");
  const [activities, setActivities] = React.useState<Activity[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadActivities = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await clientdeskService.listActivities({
        search,
        type: typeFilter,
      });
      setActivities(list);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load activity log."));
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  React.useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  const hasFilters = search.trim() !== "" || typeFilter !== "ALL";

  return (
    <div>
      <PageHeader
        title="Activity"
        description="Chronological audit trail of client, task, and note updates"
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activity"
              aria-label="Search activity"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by activity type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ActivityType | "ALL")}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="ALL">All activity types</option>
              {Object.entries(ACTIVITY_LABELS).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("ALL");
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {loading && activities.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          Loading activity timeline...
        </Card>
      ) : activities.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={Search}
            title="No matching activity"
            description="Try adjusting your search query or activity type filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("ALL");
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ActivityIcon}
            title="No activity recorded yet"
            description="Events will appear here automatically as you create clients, add notes, and complete tasks."
          />
        )
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {activities.map((item) => {
              const cfg = ACTIVITY_LABELS[item.type];
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={cfg.tone}>{cfg.label}</Badge>
                      {item.clientId && item.clientName ? (
                        <Link
                          href={`/clients/${item.clientId}`}
                          className="text-xs font-medium text-indigo-600 hover:underline"
                        >
                          {item.clientName}
                        </Link>
                      ) : (
                        item.clientName && (
                          <span className="text-xs text-slate-500">{item.clientName}</span>
                        )
                      )}
                    </div>
                    <p className="text-sm text-slate-800">{item.description}</p>
                  </div>
                  <div className="shrink-0 text-xs tabular-nums text-slate-400 sm:text-right">
                    <div>{formatRelativeTime(item.createdAt)}</div>
                    <div>{formatDateTime(item.createdAt)}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
