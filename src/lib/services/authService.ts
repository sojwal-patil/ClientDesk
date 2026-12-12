import type { UserProfile } from "@/types/crm";
import type { LoginInput, RegisterInput } from "@/lib/validations/auth";
import { ServiceError } from "@/lib/services/errors";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

async function authFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Authentication request failed (${response.status})`;
    let code = "AUTH_ERROR";
    try {
      const body = (await response.json()) as { message?: string; code?: string };
      if (body.message) message = body.message;
      if (body.code) code = body.code;
    } catch {
      // Ignore parse error
    }
    throw new ServiceError(message, code, response.status);
  }

  return (await response.json()) as T;
}

export interface RegisterResult {
  requiresVerification: boolean;
  email: string;
  message: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<RegisterResult> {
    return authFetch<RegisterResult>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async login(input: LoginInput): Promise<UserProfile> {
    const res = await authFetch<{ user: UserProfile }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.user;
  },

  async verifyEmail(token: string): Promise<{ ok: boolean; message: string }> {
    return authFetch<{ ok: boolean; message: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  async resendVerification(email: string): Promise<{ ok: boolean; message: string }> {
    return authFetch<{ ok: boolean; message: string }>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async startDemoSession(): Promise<UserProfile> {
    const res = await authFetch<{ user: UserProfile }>("/auth/demo", {
      method: "POST",
    });
    return res.user;
  },

  async logout(): Promise<void> {
    await authFetch<{ ok: boolean }>("/auth/logout", {
      method: "POST",
    });
  },
};
