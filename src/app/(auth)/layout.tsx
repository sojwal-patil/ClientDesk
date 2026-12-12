import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (session) {
    redirect("/overview");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link href="/login" className="inline-flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="ClientDesk logo"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 object-contain"
              priority
            />
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              ClientDesk
            </span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
