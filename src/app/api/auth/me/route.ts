import { NextResponse } from "next/server";
import { requireApiAuth, toSafeUserProfile } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.response) return auth.response;

  return NextResponse.json({ user: toSafeUserProfile(auth.user) }, { status: 200 });
}
