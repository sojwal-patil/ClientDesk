"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { authService } from "@/lib/services/authService";
import { getErrorMessage } from "@/lib/services/errors";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = React.useState<"verifying" | "success" | "error">(
    token ? "verifying" : "error"
  );
  const [message, setMessage] = React.useState<string>(
    token ? "Verifying your email address..." : "Missing verification token."
  );

  React.useEffect(() => {
    if (!token) return;
    let active = true;

    authService
      .verifyEmail(token)
      .then((res) => {
        if (!active) return;
        setStatus("success");
        setMessage(res.message);
      })
      .catch((err) => {
        if (!active) return;
        setStatus("error");
        setMessage(getErrorMessage(err, "This verification link is invalid or has expired."));
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <Card className="shadow-sm">
      <CardContent className="p-6 sm:p-7 text-center space-y-4">
        {status === "verifying" && (
          <>
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-semibold text-slate-900">Verifying email</h1>
            <p className="text-xs text-slate-500">{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-semibold text-slate-900">Email verified</h1>
            <p className="text-xs text-slate-600">{message}</p>
            <Link href="/login" className="block pt-2">
              <Button className="w-full">Sign in to ClientDesk</Button>
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-semibold text-slate-900">Verification failed</h1>
            <p className="text-xs text-rose-600">{message}</p>
            <div className="pt-2 space-y-2">
              <Link href="/login" className="block">
                <Button className="w-full">Back to sign in</Button>
              </Link>
              <Link href="/register" className="block">
                <Button variant="outline" className="w-full">
                  Create a new account
                </Button>
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense
      fallback={
        <Card className="shadow-sm">
          <CardContent className="p-6 text-center text-xs text-slate-500">
            Loading verification...
          </CardContent>
        </Card>
      }
    >
      <VerifyEmailContent />
    </React.Suspense>
  );
}
