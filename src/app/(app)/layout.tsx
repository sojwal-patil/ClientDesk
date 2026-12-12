import { redirect } from "next/navigation";
import { getServerSession, toSafeUserProfile } from "@/lib/auth/session";
import { UserProfileProvider } from "@/components/layout/UserProfileContext";
import { AppShell } from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <UserProfileProvider initialProfile={toSafeUserProfile(session.user)}>
      <AppShell>{children}</AppShell>
    </UserProfileProvider>
  );
}
