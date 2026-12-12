import { prisma } from "@/lib/database/prisma";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Atomic PostgreSQL-backed rate limiter for serverless environments (Vercel).
 * Uses a Serializable transaction to prevent concurrent TOCTOU bypasses.
 */
export async function checkAuthRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 15 * 60 * 1000
): Promise<RateLimitResult> {
  const now = new Date();
  const windowCutoff = new Date(now.getTime() - windowMs);

  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.rateLimitBucket.findUnique({
        where: { key },
      });

      if (!existing || existing.windowStart <= windowCutoff) {
        await tx.rateLimitBucket.upsert({
          where: { key },
          create: { key, count: 1, windowStart: now },
          update: { count: 1, windowStart: now },
        });
        return {
          allowed: true,
          remaining: Math.max(0, maxRequests - 1),
          retryAfterSeconds: 0,
        };
      }

      if (existing.count >= maxRequests) {
        const resetAtMs = existing.windowStart.getTime() + windowMs;
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((resetAtMs - now.getTime()) / 1000)
        );
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds,
        };
      }

      const updated = await tx.rateLimitBucket.update({
        where: { key },
        data: { count: { increment: 1 } },
      });

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - updated.count),
        retryAfterSeconds: 0,
      };
    },
    { isolationLevel: "Serializable" }
  );
}

export function getClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

/**
 * Doubling cooldown backed by PostgreSQL RateLimitBucket.
 * Cooldown sequence: baseSeconds, 2x, 4x, 8x... (e.g., 60s -> 120s -> 240s -> 480s),
 * capped at maxCooldownSeconds, and resets after 24 hours of inactivity.
 */
export async function checkDoublingCooldown(
  key: string,
  baseSeconds = 60,
  maxCooldownSeconds = 3600
): Promise<RateLimitResult> {
  const now = new Date();
  const resetAfterMs = 24 * 60 * 60 * 1000;

  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.rateLimitBucket.findUnique({ where: { key } });

      if (!existing || now.getTime() - existing.windowStart.getTime() >= resetAfterMs) {
        await tx.rateLimitBucket.upsert({
          where: { key },
          create: { key, count: 1, windowStart: now },
          update: { count: 1, windowStart: now },
        });
        return { allowed: true, remaining: 1, retryAfterSeconds: 0 };
      }

      const requiredWaitSeconds = Math.min(
        maxCooldownSeconds,
        baseSeconds * Math.pow(2, Math.max(0, existing.count - 1))
      );
      const elapsedMs = now.getTime() - existing.windowStart.getTime();
      const requiredWaitMs = requiredWaitSeconds * 1000;

      if (elapsedMs < requiredWaitMs) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((requiredWaitMs - elapsedMs) / 1000)
        );
        return { allowed: false, remaining: 0, retryAfterSeconds };
      }

      await tx.rateLimitBucket.update({
        where: { key },
        data: { count: { increment: 1 }, windowStart: now },
      });

      return { allowed: true, remaining: 1, retryAfterSeconds: 0 };
    },
    { isolationLevel: "Serializable" }
  );
}
