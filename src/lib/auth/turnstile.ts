interface SiteverifyResponse {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

function getExpectedHostnames(): Set<string> {
  const configured = (process.env.TURNSTILE_HOSTNAMES ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  if (configured.length > 0) {
    return new Set(configured);
  }

  if (process.env.NODE_ENV !== "production") {
    return new Set(["localhost", "127.0.0.1"]);
  }

  return new Set();
}

export async function verifyTurnstileToken(params: {
  token: string;
  expectedAction: "signup" | "login";
  clientIp: string;
}): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET?.trim();
  if (!secret) {
    return false;
  }

  const expectedHostnames = getExpectedHostnames();
  if (
    typeof params.token !== "string" ||
    params.token.length === 0 ||
    params.token.length > 2048 ||
    expectedHostnames.size === 0
  ) {
    return false;
  }

  let result: SiteverifyResponse;
  try {
    const r = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body: new URLSearchParams({
          secret,
          response: params.token,
          remoteip: params.clientIp,
        }),
      }
    );
    if (!r.ok) {
      return false;
    }
    result = (await r.json()) as SiteverifyResponse;
  } catch {
    return false;
  }

  if (
    !result.success ||
    result.action !== params.expectedAction ||
    !result.hostname ||
    !expectedHostnames.has(result.hostname.toLowerCase())
  ) {
    return false;
  }

  return true;
}
