import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/database/prisma";
import { hashPassword } from "@/lib/auth/password";
import {
  createSession,
  destroyCurrentSession,
  getSessionCookieOptions,
  toSafeUserProfile,
} from "@/lib/auth/session";
import { checkAuthRateLimit, getClientIp } from "@/lib/auth/rateLimit";
import { verifyCsrfOrigin } from "@/lib/auth/csrf";

const DEMO_EMAIL_SUFFIX = "@demo.clientdesk.local";
const DEMO_TTL_MS = 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rate = await checkAuthRateLimit(`demo-ip:${ip}`, 10, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many demo workspaces created. Please try again later.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  // Opportunistically clean up expired ephemeral demo accounts (>24h old)
  const cutoff = new Date(Date.now() - DEMO_TTL_MS);
  await prisma.user
    .deleteMany({
      where: {
        email: { endsWith: DEMO_EMAIL_SUFFIX },
        createdAt: { lt: cutoff },
      },
    })
    .catch(() => {});

  const suffix = crypto.randomBytes(6).toString("hex");
  const demoEmail = `demo_${suffix}${DEMO_EMAIL_SUFFIX}`;
  const randomPasswordHash = await hashPassword(crypto.randomBytes(24).toString("hex"));

  const now = Date.now();
  const day = 86400000;

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        email: demoEmail,
        passwordHash: randomPasswordHash,
        emailVerified: new Date(),
        fullName: "Demo Visitor",
        role: "Guest Reviewer",
        companyName: "Demo Workspace",
      },
    });

    const c1 = await tx.client.create({
      data: {
        ownerId: createdUser.id,
        fullName: "Ananya Deshmukh",
        email: `ananya.${suffix}@sahyadritech.in`,
        phone: "+91 98201 45120",
        company: "Sahyadri Tech",
        jobTitle: "VP of Operations",
        status: "ACTIVE",
        source: "Referral",
        notes: "Quarterly renewal scheduled. Prefers email summaries before Thursday syncs.",
      },
    });

    const c2 = await tx.client.create({
      data: {
        ownerId: createdUser.id,
        fullName: "Rohan Kulkarni",
        email: `rohan.${suffix}@konkanlogistics.in`,
        phone: "+91 98220 78310",
        company: "Konkan Logistics",
        jobTitle: "Director of Procurement",
        status: "LEAD",
        source: "Inbound Website",
        notes: "Requested pricing tiers for a 15-seat rollout.",
      },
    });

    const c3 = await tx.client.create({
      data: {
        ownerId: createdUser.id,
        fullName: "Snehal Bhosale",
        email: `snehal.${suffix}@deccanadvisory.in`,
        phone: "+91 98450 61234",
        company: "Deccan Advisory",
        jobTitle: "Head of Partnerships",
        status: "ACTIVE",
        source: "Partner Network",
        notes: "Onboarding completed last month. Evaluating quarterly reporting.",
      },
    });

    await tx.client.create({
      data: {
        ownerId: createdUser.id,
        fullName: "Vikram Joshi",
        email: `vikram.${suffix}@narmadafoods.in`,
        phone: "+91 98111 33490",
        company: "Narmada Foods",
        jobTitle: "Managing Partner",
        status: "INACTIVE",
        source: "Conference",
        notes: "Paused engagement until next budget cycle.",
      },
    });

    await tx.task.createMany({
      data: [
        {
          ownerId: createdUser.id,
          clientId: c2.id,
          title: "Send 15-seat proposal & SLA breakdown",
          description: "Include annual vs monthly billing comparison.",
          priority: "HIGH",
          status: "TODO",
          dueDate: new Date(now + 2 * day),
        },
        {
          ownerId: createdUser.id,
          clientId: c1.id,
          title: "Prepare Q2 account review summary",
          description: "Summarize adoption metrics and open action items.",
          priority: "MEDIUM",
          status: "IN_PROGRESS",
          dueDate: new Date(now - 1 * day),
        },
        {
          ownerId: createdUser.id,
          clientId: c3.id,
          title: "Schedule onboarding walkthrough",
          description: "Coordinate 30-minute session with partner team.",
          priority: "LOW",
          status: "COMPLETED",
          dueDate: new Date(now - 3 * day),
          completedAt: new Date(now - 2 * day),
        },
      ],
    });

    await tx.note.createMany({
      data: [
        {
          ownerId: createdUser.id,
          clientId: c1.id,
          content: "Confirmed quarterly executive summaries should go out every 1st Monday.",
        },
        {
          ownerId: createdUser.id,
          clientId: c2.id,
          content: "Discovery call went well; security checklist due next week.",
        },
      ],
    });

    await tx.activity.createMany({
      data: [
        {
          ownerId: createdUser.id,
          clientId: c2.id,
          clientName: c2.fullName,
          type: "NOTE_ADDED",
          description: `Added a note for ${c2.fullName}: "Discovery call went well; security checklist due next week."`,
          createdAt: new Date(now - 3600 * 1000),
        },
        {
          ownerId: createdUser.id,
          clientId: c3.id,
          clientName: c3.fullName,
          type: "TASK_COMPLETED",
          description: `Completed task "Schedule onboarding walkthrough" for ${c3.fullName}.`,
          createdAt: new Date(now - 2 * day),
        },
        {
          ownerId: createdUser.id,
          clientId: c2.id,
          clientName: c2.fullName,
          type: "TASK_CREATED",
          description: `Created task "Send 15-seat proposal & SLA breakdown" for ${c2.fullName} (HIGH priority).`,
          createdAt: new Date(now - 2 * day),
        },
        {
          ownerId: createdUser.id,
          clientId: c1.id,
          clientName: c1.fullName,
          type: "CLIENT_CREATED",
          description: `Added client ${c1.fullName} (${c1.company}) as ACTIVE.`,
          createdAt: new Date(now - 5 * day),
        },
      ],
    });

    return createdUser;
  });

  await destroyCurrentSession();
  const { rawToken, expiresAt } = await createSession(user.id);
  const response = NextResponse.json(
    { user: toSafeUserProfile(user) },
    { status: 201 }
  );
  response.cookies.set({
    ...getSessionCookieOptions(expiresAt),
    value: rawToken,
  });

  return response;
}
