import Image from "next/image";
import {
  Activity,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Users,
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Clients", icon: Users, active: false },
  { label: "Tasks", icon: CheckSquare, active: false },
  { label: "Activity", icon: Activity, active: false },
] as const;

const DEMO_CLIENTS = [
  {
    name: "Ananya Deshmukh",
    company: "Sahyadri Tech",
    status: "Active",
    dotClass: "bg-[#059669]",
    badgeClass: "bg-emerald-50 text-[#059669] ring-emerald-600/15",
  },
  {
    name: "Rohan Kulkarni",
    company: "Konkan Logistics",
    status: "Lead",
    dotClass: "bg-[#5035ED]",
    badgeClass: "bg-indigo-50 text-[#5035ED] ring-indigo-600/15",
  },
  {
    name: "Snehal Bhosale",
    company: "Deccan Advisory",
    status: "Active",
    dotClass: "bg-[#059669]",
    badgeClass: "bg-emerald-50 text-[#059669] ring-emerald-600/15",
  },
  {
    name: "Vikram Joshi",
    company: "Narmada Foods",
    status: "Inactive",
    dotClass: "bg-[#98A2B3]",
    badgeClass: "bg-slate-100 text-[#667085] ring-slate-900/10",
  },
] as const;

const DEMO_FOLLOWUPS = [
  {
    title: "Send Q2 renewal proposal",
    client: "Sahyadri Tech",
    priority: "High",
    priorityClass: "bg-rose-50 text-[#DC2626] ring-rose-600/15",
    due: "Tomorrow",
  },
  {
    title: "Confirm onboarding walkthrough",
    client: "Konkan Logistics",
    priority: "Medium",
    priorityClass: "bg-amber-50 text-[#D97706] ring-amber-600/15",
    due: "16 Dec",
  },
  {
    title: "Share quarterly usage summary",
    client: "Deccan Advisory",
    priority: "Low",
    priorityClass: "bg-slate-100 text-[#667085] ring-slate-900/10",
    due: "19 Dec",
  },
] as const;

/**
 * Static product demonstration of the ClientDesk workspace (no live data fetching).
 */
export function HeroDashboardPreview() {
  return (
    <div
      aria-label="ClientDesk workspace product demonstration"
      className="mx-auto max-w-[1100px] overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white shadow-[0_14px_40px_rgba(16,24,40,0.07)] select-none pointer-events-none"
    >
      <div className="flex flex-col md:flex-row">
        {/* Application Sidebar (Desktop & Tablet) */}
        <aside className="hidden md:flex w-52 shrink-0 flex-col justify-between border-r border-[#E5E7EB] bg-[#F8F9FC]/60 p-4">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 px-2">
              <Image
                src="/logo.png"
                alt=""
                width={24}
                height={24}
                className="h-6 w-6 shrink-0 object-contain"
              />
              <span className="text-sm font-semibold text-[#101828]">
                ClientDesk
              </span>
            </div>

            <div className="space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={
                      item.active
                        ? "flex items-center gap-2.5 rounded-[8px] bg-white px-2.5 py-2 text-xs font-medium text-[#101828] shadow-2xs ring-1 ring-[#E5E7EB]"
                        : "flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-xs font-medium text-[#667085]"
                    }
                  >
                    <Icon
                      className={
                        item.active
                          ? "h-3.5 w-3.5 text-[#5035ED]"
                          : "h-3.5 w-3.5 text-[#98A2B3]"
                      }
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    {item.label}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#E5E7EB] pt-3">
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium text-[#667085]">
              <Settings className="h-3.5 w-3.5 text-[#98A2B3]" strokeWidth={1.5} aria-hidden="true" />
              Settings
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 bg-white p-4 sm:p-6">
          {/* Workspace Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <p className="text-sm font-semibold text-[#101828]">
                Workspace overview
              </p>
              <p className="text-xs text-[#667085]">
                Sample demonstration view
              </p>
            </div>
            <div className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[#5035ED] px-3 text-xs font-medium text-white">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Add client
            </div>
          </div>

          {/* Internally Consistent Metrics (12 Active + 5 Lead + 3 Inactive = 20 Total) */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F8F9FC]/60 p-3 sm:p-4">
              <span className="block text-xs text-[#667085]">Active clients</span>
              <span className="mt-1 block text-xl font-semibold tabular-nums text-[#101828] sm:text-2xl">
                12
              </span>
            </div>
            <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F8F9FC]/60 p-3 sm:p-4">
              <span className="block text-xs text-[#667085]">New leads</span>
              <span className="mt-1 block text-xl font-semibold tabular-nums text-[#101828] sm:text-2xl">
                5
              </span>
            </div>
            <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F8F9FC]/60 p-3 sm:p-4">
              <span className="block text-xs text-[#667085]">Pending tasks</span>
              <span className="mt-1 block text-xl font-semibold tabular-nums text-[#101828] sm:text-2xl">
                4
              </span>
            </div>
          </div>

          {/* Client Status Distribution */}
          <div className="mt-4 rounded-[10px] border border-[#E5E7EB] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#101828]">
                Client status distribution
              </span>
              <div className="flex items-center gap-4 tabular-nums text-[#667085]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                  12 Active
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5035ED]" aria-hidden="true" />
                  5 Lead
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#98A2B3]" aria-hidden="true" />
                  3 Inactive
                </span>
              </div>
            </div>
            <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-[6px] bg-slate-100 gap-0.5">
              <div className="h-full bg-[#059669]" style={{ width: "60%" }} />
              <div className="h-full bg-[#5035ED]" style={{ width: "25%" }} />
              <div className="h-full bg-[#98A2B3]" style={{ width: "15%" }} />
            </div>
          </div>

          {/* Recent Clients & Upcoming Follow-ups */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-[#667085]">
                Recent clients
              </p>
              <div className="divide-y divide-[#E5E7EB] rounded-[10px] border border-[#E5E7EB]">
                {DEMO_CLIENTS.slice(0, 3).map((client) => (
                  <div
                    key={client.company}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#101828]">
                        {client.name}
                      </p>
                      <p className="truncate text-[#667085]">{client.company}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2 py-0.5 font-medium ring-1 ring-inset ${client.badgeClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${client.dotClass}`}
                        aria-hidden="true"
                      />
                      {client.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[#667085]">
                Upcoming follow-ups
              </p>
              <div className="divide-y divide-[#E5E7EB] rounded-[10px] border border-[#E5E7EB]">
                {DEMO_FOLLOWUPS.map((task) => (
                  <div
                    key={task.title}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#101828]">
                        {task.title}
                      </p>
                      <p className="truncate text-[#667085]">{task.client}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`inline-flex rounded-[6px] px-2 py-0.5 font-medium ring-1 ring-inset ${task.priorityClass}`}
                      >
                        {task.priority}
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 tabular-nums text-[#667085]">
                        <Clock className="h-3 w-3 text-[#98A2B3]" strokeWidth={1.5} aria-hidden="true" />
                        {task.due}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Showcase 1: Client Directory & Notes Preview
 */
export function ClientDirectoryPreview() {
  return (
    <div
      aria-label="Client directory interface demonstration"
      className="overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.05)] select-none pointer-events-none"
    >
      {/* Search & Status Filter Strip */}
      <div className="flex flex-col gap-2.5 border-b border-[#E5E7EB] bg-[#F8F9FC]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-[8px] border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs text-[#98A2B3]">
          <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Search clients</span>
        </div>
        <div className="inline-flex items-center justify-between rounded-[8px] border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#667085]">
          Status: All
        </div>
      </div>

      {/* Directory Rows */}
      <div className="divide-y divide-[#E5E7EB]">
        {DEMO_CLIENTS.map((client) => (
          <div
            key={client.company}
            className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-[#101828]">{client.name}</p>
              <p className="truncate text-[#667085]">{client.company}</p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2 py-0.5 font-medium ring-1 ring-inset ${client.badgeClass}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${client.dotClass}`}
                aria-hidden="true"
              />
              {client.status}
            </span>
          </div>
        ))}
      </div>

      {/* Interaction Note Preview */}
      <div className="border-t border-[#E5E7EB] bg-[#F8F9FC]/70 px-4 py-3">
        <p className="text-xs font-medium text-[#101828]">Latest interaction note</p>
        <p className="mt-1 text-xs leading-relaxed text-[#667085]">
          Sahyadri Tech — Confirmed Q2 review call for Thursday; preparing renewal summary.
        </p>
      </div>
    </div>
  );
}

/**
 * Showcase 2: Follow-up Task Management Preview
 */
export function TaskManagementPreview() {
  const tasks = [
    {
      title: "Send Q2 renewal proposal",
      client: "Sahyadri Tech",
      priority: "High",
      priorityClass: "bg-rose-50 text-[#DC2626] ring-rose-600/15",
      due: "Overdue · Yesterday",
      overdue: true,
      completed: false,
    },
    {
      title: "Confirm onboarding walkthrough",
      client: "Konkan Logistics",
      priority: "Medium",
      priorityClass: "bg-amber-50 text-[#D97706] ring-amber-600/15",
      due: "Due 16 Dec",
      overdue: false,
      completed: false,
    },
    {
      title: "Share quarterly usage summary",
      client: "Deccan Advisory",
      priority: "Low",
      priorityClass: "bg-slate-100 text-[#667085] ring-slate-900/10",
      due: "Due 19 Dec",
      overdue: false,
      completed: false,
    },
    {
      title: "Send signed kickoff checklist",
      client: "Narmada Foods",
      priority: "Medium",
      priorityClass: "bg-amber-50 text-[#D97706] ring-amber-600/15",
      due: "Completed 10 Dec",
      overdue: false,
      completed: true,
    },
  ] as const;

  return (
    <div
      aria-label="Follow-up task management demonstration"
      className="overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.05)] select-none pointer-events-none"
    >
      <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8F9FC]/60 px-4 py-3 text-xs">
        <span className="font-medium text-[#101828]">Follow-up tasks</span>
        <span className="tabular-nums font-medium text-[#DC2626]">1 overdue</span>
      </div>

      <div className="divide-y divide-[#E5E7EB]">
        {tasks.map((task) => (
          <div
            key={task.title}
            className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              {task.completed ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#98A2B3]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p
                  className={
                    task.completed
                      ? "truncate font-medium text-[#98A2B3] line-through"
                      : "truncate font-medium text-[#101828]"
                  }
                >
                  {task.title}
                </p>
                <p className="mt-0.5 truncate text-[#667085]">
                  {task.client} ·{" "}
                  <span className={task.overdue ? "font-medium text-[#DC2626]" : ""}>
                    {task.due}
                  </span>
                </p>
              </div>
            </div>
            <span
              className={`inline-flex shrink-0 rounded-[6px] px-2 py-0.5 font-medium ring-1 ring-inset ${task.priorityClass}`}
            >
              {task.priority}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Showcase 3: Activity History Timeline Preview
 */
export function ActivityTimelinePreview() {
  const events = [
    {
      type: "Task completed",
      badgeClass: "bg-emerald-50 text-[#059669] ring-emerald-600/15",
      description: 'Completed "Send signed kickoff checklist" for Narmada Foods.',
      time: "18m ago",
    },
    {
      type: "Note added",
      badgeClass: "bg-indigo-50 text-[#5035ED] ring-indigo-600/15",
      description: "Added interaction note for Sahyadri Tech regarding Q2 renewal.",
      time: "2h ago",
    },
    {
      type: "Client updated",
      badgeClass: "bg-slate-100 text-[#667085] ring-slate-900/10",
      description: "Updated Konkan Logistics status from Lead to Active.",
      time: "Yesterday",
    },
    {
      type: "Client created",
      badgeClass: "bg-indigo-50 text-[#5035ED] ring-indigo-600/15",
      description: "Added Deccan Advisory to workspace clients.",
      time: "10 Dec",
    },
  ] as const;

  return (
    <div
      aria-label="Activity timeline demonstration"
      className="overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.05)] select-none pointer-events-none"
    >
      <div className="border-b border-[#E5E7EB] bg-[#F8F9FC]/60 px-4 py-3 text-xs font-medium text-[#101828]">
        Workspace activity
      </div>

      <div className="divide-y divide-[#E5E7EB]">
        {events.map((event) => (
          <div key={event.description} className="px-4 py-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex rounded-[6px] px-2 py-0.5 font-medium ring-1 ring-inset ${event.badgeClass}`}
              >
                {event.type}
              </span>
              <span className="tabular-nums text-[#98A2B3]">{event.time}</span>
            </div>
            <p className="leading-relaxed text-[#667085]">{event.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
