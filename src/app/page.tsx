import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  Check,
  CheckSquare,
  FileText,
  LayoutDashboard,
  Search,
  Users,
} from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import {
  ActivityTimelinePreview,
  ClientDirectoryPreview,
  HeroDashboardPreview,
  TaskManagementPreview,
} from "@/components/landing/ProductPreviews";

export const dynamic = "force-dynamic";

const LANDING_TITLE = "ClientDesk — Simple CRM for Small Businesses and Teams";
const LANDING_DESCRIPTION =
  "Manage clients, track leads, organize follow-ups, and maintain client activity in one simple CRM workspace. Built for small businesses and service-based teams.";

export const metadata: Metadata = {
  title: LANDING_TITLE,
  description: LANDING_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "ClientDesk",
    title: LANDING_TITLE,
    description: LANDING_DESCRIPTION,
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "ClientDesk Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: LANDING_TITLE,
    description: LANDING_DESCRIPTION,
    images: ["/logo.png"],
  },
};

const CORE_BENEFITS = [
  {
    icon: Users,
    title: "Organized Client Relationships",
    description:
      "Keep client information, contact details, and important conversations together in one accessible workspace.",
  },
  {
    icon: CalendarCheck,
    title: "Stay on Top of Follow-ups",
    description:
      "Keep track of upcoming tasks, deadlines, and pending conversations without relying on scattered notes.",
  },
  {
    icon: LayoutDashboard,
    title: "Clear Business Visibility",
    description:
      "Understand your active clients, new leads, and pending workload at a glance.",
  },
] as const;

const ADDITIONAL_FEATURES = [
  {
    icon: Users,
    title: "Client Management",
    description:
      "Keep every client, contact, and business detail organized in one place.",
  },
  {
    icon: CheckSquare,
    title: "Follow-up Tasks",
    description:
      "Stay on top of deadlines, pending tasks, and upcoming conversations.",
  },
  {
    icon: LayoutDashboard,
    title: "Workspace Insights",
    description:
      "Understand your client portfolio and pending workload at a glance.",
  },
  {
    icon: Activity,
    title: "Activity History",
    description:
      "Maintain a clear record of client interactions, notes, and updates.",
  },
  {
    icon: Search,
    title: "Instant Search",
    description:
      "Find the right client without digging through spreadsheets or scattered documents.",
  },
  {
    icon: FileText,
    title: "Interaction Notes",
    description:
      "Keep important conversations and client requirements accessible.",
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    icon: Users,
    title: "Add your clients",
    description:
      "Create client records and organize important business and contact information.",
  },
  {
    step: "02",
    icon: CalendarCheck,
    title: "Plan your follow-ups",
    description:
      "Create client-linked tasks, assign priorities, and manage upcoming deadlines.",
  },
  {
    step: "03",
    icon: Activity,
    title: "Stay organized",
    description:
      "Track client activity, update records, and manage your daily responsibilities from one workspace.",
  },
] as const;

const AUDIENCES = [
  {
    title: "Marketing agencies",
    description:
      "Keep client contacts, campaign follow-ups, and meeting notes aligned across accounts.",
  },
  {
    title: "Freelancers and consultants",
    description:
      "Track leads, active retainers, and next deliverables without complex spreadsheets.",
  },
  {
    title: "Small businesses",
    description:
      "Maintain a clean directory of customers, past inquiries, and day-to-day commitments.",
  },
  {
    title: "Service-based teams",
    description:
      "Record client conversations, assign task priorities, and monitor pending work in one place.",
  },
] as const;

export default async function LandingPage() {
  const session = await getServerSession();
  const isSignedIn = Boolean(session);
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101828]">
      {/* 1. Navigation Bar */}
      <LandingNavbar isSignedIn={isSignedIn} />

      <main className="flex-1">
        {/* 2 & 3. Centred Hero + CTAs */}
        <section className="mx-auto max-w-[1200px] px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-xs font-medium text-[#5035ED]">
              The CRM for small teams
            </p>
            <h1 className="mt-4 text-[36px] font-medium leading-[1.1] tracking-[-0.025em] text-[#101828] sm:text-[52px] lg:text-[60px]">
              Every client. Every follow-up.
              <br />
              One workspace.
            </h1>
            <p className="mx-auto mt-5 max-w-[600px] text-[17px] leading-[1.6] text-[#667085] sm:text-[18px]">
              Manage leads, organize client relationships, and stay on top of every follow-up — without the complexity of traditional CRMs.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {isSignedIn ? (
                <Link
                  href="/overview"
                  className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-[8px] bg-[#5035ED] px-6 text-[15px] font-medium text-white hover:bg-[#4328D8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
                >
                  Open Workspace
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-[8px] bg-[#5035ED] px-6 text-[15px] font-medium text-white hover:bg-[#4328D8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              )}
              <a
                href="#features"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-white px-6 text-[15px] font-medium text-[#101828] hover:bg-[#F8F9FC] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
              >
                Explore features
              </a>
            </div>
          </div>

          {/* 4. Product Dashboard Preview */}
          <div className="mt-12 sm:mt-14">
            <HeroDashboardPreview />
          </div>
        </section>

        {/* 5. Core Benefits */}
        <section className="border-t border-[#E5E7EB] bg-[#F8F9FC] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-[600px]">
              <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[36px]">
                Everything you need to stay organized
              </h2>
              <p className="mt-3 text-[16px] leading-[1.6] text-[#667085]">
                A focused workspace for managing client relationships, daily responsibilities, and business follow-ups.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
              {CORE_BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.title} className="space-y-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white text-[#5035ED]">
                      <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <h3 className="text-[18px] font-medium text-[#101828]">
                      {benefit.title}
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-[#667085]">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6, 7, 8. Detailed Feature Showcases */}
        <section
          id="features"
          className="scroll-mt-20 border-t border-[#E5E7EB] bg-white py-12 sm:py-16 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px] space-y-16 px-4 sm:space-y-24 sm:px-6 lg:px-8">
            {/* Showcase 1 — Client Management */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium text-[#5035ED]">
                  Client management
                </p>
                <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[34px]">
                  Every client, exactly where you need them
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#667085] sm:text-[16px]">
                  Keep your client records organized, searchable, and accessible. Manage business details, contact information, client status, and interaction notes without switching between spreadsheets and scattered documents.
                </p>
                <ul className="space-y-2 pt-2">
                  {[
                    "Search and filter client records",
                    "Organize clients by their current status",
                    "Maintain important interaction notes",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] text-[#101828]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#5035ED]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-7">
                <ClientDirectoryPreview />
              </div>
            </div>

            {/* Showcase 2 — Follow-up Management (Alternating) */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <TaskManagementPreview />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-5 space-y-4">
                <p className="text-xs font-medium text-[#5035ED]">
                  Follow-up management
                </p>
                <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[34px]">
                  Never lose track of the next step
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#667085] sm:text-[16px]">
                  Manage client-linked tasks, prioritize important follow-ups, and stay aware of upcoming deadlines from a single workspace.
                </p>
                <ul className="space-y-2 pt-2">
                  {[
                    "Client-linked follow-up tasks",
                    "Priority levels and due dates",
                    "Pending and overdue task visibility",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] text-[#101828]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#5035ED]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Showcase 3 — Activity History */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium text-[#5035ED]">
                  Activity history
                </p>
                <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[34px]">
                  Know what happened, and what comes next
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#667085] sm:text-[16px]">
                  Maintain a clear chronological record of client interactions, status changes, notes, and completed tasks.
                </p>
                <ul className="space-y-2 pt-2">
                  {[
                    "Automatically recorded workspace activity",
                    "Timestamped interaction history",
                    "Clear visibility into recent client updates",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[14px] text-[#101828]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#5035ED]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-7">
                <ActivityTimelinePreview />
              </div>
            </div>
          </div>
        </section>

        {/* 9. Additional Features Grid */}
        <section className="border-t border-[#E5E7EB] bg-[#F8F9FC] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-[560px]">
              <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[34px]">
                Built for the way you work
              </h2>
              <p className="mt-3 text-[16px] leading-[1.6] text-[#667085]">
                Essential tools for managing client relationships without unnecessary complexity.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {ADDITIONAL_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="border-t border-[#E5E7EB] pt-5"
                  >
                    <Icon
                      className="h-4 w-4 text-[#5035ED]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h3 className="mt-3 text-[16px] font-medium text-[#101828]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#667085]">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. How It Works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-[#E5E7EB] bg-white py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-[560px]">
              <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[34px]">
                Get organized in three simple steps
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="border-t border-[#E5E7EB] pt-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium tabular-nums text-[#5035ED]">
                        Step {item.step}
                      </span>
                      <Icon
                        className="h-4 w-4 text-[#98A2B3]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="text-[18px] font-medium text-[#101828]">
                      {item.title}
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-[#667085]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. Target Audience */}
        <section className="border-t border-[#E5E7EB] bg-[#F8F9FC] py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-3">
                <h2 className="text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[32px]">
                  Built for businesses that value relationships
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#667085]">
                  Designed for teams that want structured client records and clear follow-ups without enterprise overhead.
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {AUDIENCES.map((aud) => (
                  <div
                    key={aud.title}
                    className="border-l-2 border-[#E5E7EB] pl-4 space-y-2"
                  >
                    <h3 className="text-[16px] font-medium text-[#101828]">
                      {aud.title}
                    </h3>
                    <p className="text-[14px] leading-[1.6] text-[#667085]">
                      {aud.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 12. Final Call-to-Action */}
        <section className="border-t border-[#E5E7EB] bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F8F9FC] px-6 py-12 text-center sm:px-12 sm:py-16">
              <h2 className="mx-auto max-w-[540px] text-[28px] font-medium leading-[1.2] text-[#101828] sm:text-[36px]">
                Make client management simpler
              </h2>
              <p className="mx-auto mt-3 max-w-[520px] text-[16px] leading-[1.6] text-[#667085]">
                Bring your clients, follow-ups, and important conversations together in one organized workspace.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {isSignedIn ? (
                  <Link
                    href="/overview"
                    className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-[8px] bg-[#5035ED] px-6 text-[15px] font-medium text-white hover:bg-[#4328D8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
                  >
                    Open Workspace
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-[8px] bg-[#5035ED] px-6 text-[15px] font-medium text-white hover:bg-[#4328D8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
                    >
                      Get started
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-white px-6 text-[15px] font-medium text-[#101828] hover:bg-[#F8F9FC] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 13. Professional Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand Area */}
            <div className="lg:col-span-6 space-y-3">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <Image
                  src="/logo.png"
                  alt="ClientDesk logo"
                  width={24}
                  height={24}
                  className="h-6 w-6 shrink-0 object-contain"
                />
                <span className="text-sm font-semibold text-[#101828]">
                  ClientDesk
                </span>
              </Link>
              <p className="max-w-[320px] text-[13px] leading-relaxed text-[#667085]">
                A focused CRM for managing clients, follow-ups, and business relationships.
              </p>
            </div>

            {/* Product Links */}
            <div className="lg:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold text-[#101828]">Product</p>
              <ul className="space-y-2 text-[13px] text-[#667085]">
                <li>
                  <a href="#features" className="hover:text-[#101828] transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#101828] transition-colors">
                    How it works
                  </a>
                </li>
                {isSignedIn && (
                  <li>
                    <Link href="/overview" className="hover:text-[#101828] transition-colors">
                      Open Workspace
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Account Links */}
            <div className="lg:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold text-[#101828]">Account</p>
              <ul className="space-y-2 text-[13px] text-[#667085]">
                <li>
                  <Link href="/login" className="hover:text-[#101828] transition-colors">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#101828] transition-colors">
                    Create account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E5E7EB] pt-6 text-xs text-[#98A2B3]">
            © {currentYear} ClientDesk. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
