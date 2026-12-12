import * as React from "react";
import { cn } from "@/lib/utils/cn";
import type { ClientStatus, TaskPriority, TaskStatus } from "@/types/crm";

export type BadgeTone =
  | "neutral"
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "slate";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-slate-100/80 text-slate-700 ring-slate-900/[0.08]",
  indigo: "bg-indigo-50/80 text-indigo-700 ring-indigo-600/15",
  emerald: "bg-emerald-50/80 text-emerald-700 ring-emerald-600/15",
  amber: "bg-amber-50/80 text-amber-800 ring-amber-600/15",
  rose: "bg-rose-50/80 text-rose-700 ring-rose-600/15",
  slate: "bg-slate-100/80 text-slate-600 ring-slate-900/[0.08]",
};

const dotClasses: Record<BadgeTone, string> = {
  neutral: "bg-slate-500",
  indigo: "bg-indigo-600",
  emerald: "bg-emerald-600",
  amber: "bg-amber-600",
  rose: "bg-rose-600",
  slate: "bg-slate-400",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

export function Badge({
  tone = "neutral",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClasses[tone])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

const CLIENT_STATUS_MAP: Record<ClientStatus, { label: string; tone: BadgeTone }> = {
  LEAD: { label: "Lead", tone: "indigo" },
  ACTIVE: { label: "Active", tone: "emerald" },
  INACTIVE: { label: "Inactive", tone: "slate" },
};

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const cfg = CLIENT_STATUS_MAP[status];
  return (
    <Badge tone={cfg.tone} dot>
      {cfg.label}
    </Badge>
  );
}

const TASK_STATUS_MAP: Record<TaskStatus, { label: string; tone: BadgeTone }> = {
  TODO: { label: "To Do", tone: "slate" },
  IN_PROGRESS: { label: "In Progress", tone: "indigo" },
  COMPLETED: { label: "Completed", tone: "emerald" },
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const cfg = TASK_STATUS_MAP[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const TASK_PRIORITY_MAP: Record<TaskPriority, { label: string; tone: BadgeTone }> = {
  LOW: { label: "Low", tone: "slate" },
  MEDIUM: { label: "Medium", tone: "amber" },
  HIGH: { label: "High", tone: "rose" },
};

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const cfg = TASK_PRIORITY_MAP[priority];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
