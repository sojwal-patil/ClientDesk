import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  CheckSquare,
  Clock,
  Users,
} from "lucide-react";
import { getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const PREVIEW_ACCOUNTS = [
  {
    company: "Sahyadri Tech",
    contact: "operations@sahyadritech.in",
    status: "Active",
    dotClass: "bg-emerald-600",
    badgeClass: "bg-emerald-50/80 text-emerald-700 ring-emerald-600/15",
    updated: "Today",
  },
  {
    company: "Konkan Logistics",
    contact: "procurement@konkanlogistics.in",
    status: "Lead",
    dotClass: "bg-indigo-600",
    badgeClass: "bg-indigo-50/80 text-indigo-700 ring-indigo-600/15",
    updated: "Yesterday",
  },
  {
    company: "Deccan Capital",
    contact: "partners@deccancapital.in",
    status: "Inactive",
    dotClass: "bg-slate-400",
    badgeClass: "bg-slate-100/80 text-slate-600 ring-slate-900/[0.08]",
    updated: "9 Dec",
  },
] as const;

const PREVIEW_TASKS = [
  {
    title: "Send Q2 renewal proposal",
    account: "Sahyadri Tech",
    priority: "High",
    priorityClass: "bg-rose-50/80 text-rose-700 ring-rose-600/15",
    due: "Tomorrow",
  },
  {
    title: "Schedule onboarding walkthrough",
    account: "Konkan Logistics",
    priority: "Medium",
    priorityClass: "bg-amber-50/80 text-amber-800 ring-amber-600/15",
    due: "16 Dec",
  },
] as const;

const CAPABILITIES = [
  {
    icon: Users,
    title: "Client directory & notes",
    description:
      "Searchable records by name, email, or company with status filtering, column sorting, pagination, and timestamped interaction notes.",
  },
  {
    icon: CheckSquare,
    title: "Follow-up tasks",
    description:
      "Client-linked tasks with Low, Medium, and High priorities, due-date sorting, inline status updates, and overdue indicators.",
  },
  {
    icon: Activity,
    title: "Automatic activity log",
    description:
      "Every new client, status update, note, and completed task is recorded automatically in a chronological workspace timeline.",
  },
] as const;

export default async function LandingPage() {
  const session = await getServerSession();
  const isSignedIn = Boolean(session);

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8fa] text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-900/[0.08] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="ClientDesk logo"
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 object-contain"
              priority
            />
            <span className="text-base font-medium text-slate-900">
              ClientDesk
            </span>
          </Link>

          <nav aria-label="Primary actions" className="flex items-center gap-3">
            {isSignedIn ? (
              <Link
                href="/overview"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
              >
                Go to Overview
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-9 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Asymmetric Split Hero */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-4">
                <h1 className="text-3xl font-medium leading-[1.15] text-slate-900 sm:text-4xl">
                  Client records, follow-ups, and activity in one ledger
                </h1>
                <p className="text-base leading-relaxed text-slate-600">
                  A focused CRM for small service teams to track leads, manage active accounts, and keep every client note and task in order.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {isSignedIn ? (
                  <Link
                    href="/overview"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                  >
                    Open Overview
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                    >
                      Create account
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex h-10 items-center rounded-lg border border-slate-900/[0.1] bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Right Product Preview */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-slate-900/[0.08] bg-white shadow-sm">
                {/* Preview Header Bar */}
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-600" aria-hidden="true" />
                    <span className="text-xs font-medium text-slate-900">
                      Workspace Overview
                    </span>
                  </div>
                  <span className="text-xs tabular-nums text-slate-400">
                    IST · Asia/Kolkata
                  </span>
                </div>

                <div className="p-5 space-y-5">
                  {/* Compact Stat Row */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-900/[0.08] bg-[#f7f8fa]/60 p-3.5">
                      <span className="block text-xs text-slate-500">Active clients</span>
                      <span className="mt-1.5 block text-2xl font-medium tabular-nums text-slate-900">
                        14
                      </span>
                    </div>
                    <div className="rounded-xl border border-slate-900/[0.08] bg-[#f7f8fa]/60 p-3.5">
                      <span className="block text-xs text-slate-500">New leads</span>
                      <span className="mt-1.5 block text-2xl font-medium tabular-nums text-slate-900">
                        6
                      </span>
                    </div>
                    <div className="rounded-xl border border-slate-900/[0.08] bg-[#f7f8fa]/60 p-3.5">
                      <span className="block text-xs text-slate-500">Pending tasks</span>
                      <span className="mt-1.5 block text-2xl font-medium tabular-nums text-slate-900">
                        4
                      </span>
                    </div>
                  </div>

                  {/* Unified Status Distribution Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        Client status distribution
                      </span>
                      <span className="tabular-nums text-slate-500">
                        24 total
                      </span>
                    </div>
                    <div className="flex h-2 w-full overflow-hidden rounded-md bg-slate-100 gap-0.5">
                      <div className="h-full bg-emerald-600" style={{ width: "58%" }} />
                      <div className="h-full bg-indigo-600" style={{ width: "25%" }} />
                      <div className="h-full bg-slate-400" style={{ width: "17%" }} />
                    </div>
                  </div>

                  {/* Client Rows */}
                  <div className="rounded-xl border border-slate-900/[0.08]">
                    <div className="border-b border-slate-100 px-4 py-2.5 text-xs font-medium text-slate-500">
                      Recent accounts
                    </div>
                    <ul className="divide-y divide-slate-100">
                      {PREVIEW_ACCOUNTS.map((item) => (
                        <li
                          key={item.company}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {item.company}
                            </p>
                            <p className="truncate text-slate-500">{item.contact}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${item.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${item.dotClass}`}
                                aria-hidden="true"
                              />
                              {item.status}
                            </span>
                            <span className="hidden sm:inline w-16 text-right tabular-nums text-slate-400">
                              {item.updated}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Upcoming Follow-ups */}
                  <div className="rounded-xl border border-slate-900/[0.08]">
                    <div className="border-b border-slate-100 px-4 py-2.5 text-xs font-medium text-slate-500">
                      Upcoming follow-ups
                    </div>
                    <ul className="divide-y divide-slate-100">
                      {PREVIEW_TASKS.map((task) => (
                        <li
                          key={task.title}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {task.title}
                            </p>
                            <p className="truncate text-slate-500">{task.account}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${task.priorityClass}`}
                            >
                              {task.priority}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums text-slate-500">
                              <Clock className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                              {task.due}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Strip */}
        <section className="border-t border-slate-900/[0.08] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.title} className="space-y-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/[0.08] bg-[#f7f8fa] text-slate-700">
                      <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <h2 className="text-sm font-medium text-slate-900">
                      {cap.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/[0.08] bg-[#f7f8fa]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">ClientDesk</span>
            <span>·</span>
            <span>clientdesk.sojwal.dev</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-slate-900 transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-slate-900 transition-colors">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
