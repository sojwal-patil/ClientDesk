"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { authService } from "@/lib/services/authService";
import { getErrorMessage } from "@/lib/services/errors";

export default function RegisterPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = React.useState<string | null>(null);
  const [resendStatus, setResendStatus] = React.useState<string | null>(null);
  const [resending, setResending] = React.useState(false);
  const [resetCounter, setResetCounter] = React.useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      turnstileToken: "",
    },
  });

  const handleTurnstileToken = React.useCallback(
    (token: string) => {
      setValue("turnstileToken", token, { shouldValidate: token !== "" });
    },
    [setValue]
  );

  const onSubmit = async (values: RegisterInput) => {
    setSubmitError(null);
    setResendStatus(null);
    try {
      const result = await authService.register(values);
      if (result.requiresVerification) {
        setPendingEmail(result.email);
      } else {
        router.push("/overview");
        router.refresh();
      }
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to create account."));
      setResetCounter((c) => c + 1);
    }
  };

  const handleResend = async () => {
    if (!pendingEmail) return;
    setResending(true);
    setResendStatus(null);
    setSubmitError(null);
    try {
      const res = await authService.resendVerification(pendingEmail);
      setResendStatus(res.message);
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to resend verification email."));
    } finally {
      setResending(false);
    }
  };

  if (pendingEmail) {
    return (
      <Card className="shadow-sm">
        <CardContent className="p-6 sm:p-7 text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <MailCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Verify your email</h1>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              We sent a verification link to{" "}
              <span className="font-medium text-slate-900">{pendingEmail}</span>.
              Click the link in your inbox to activate your account before signing in.
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              {submitError}
            </div>
          )}

          {resendStatus && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
            >
              {resendStatus}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResend}
              loading={resending}
            >
              Resend verification email
            </Button>
            <Link href="/login" className="block">
              <Button className="w-full">Go to sign in</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm">
      <CardContent className="p-6 sm:p-7">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900">Create your account</h1>
          <p className="mt-1 text-xs text-slate-500">
            Start managing your clients, tasks, and follow-ups in ClientDesk.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="register-fullName" className="block text-xs font-medium text-slate-700">
              Full name
            </label>
            <input
              id="register-fullName"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              {...register("fullName")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-medium text-slate-700">
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              {...register("email")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters with letters & numbers"
              {...register("password")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
            )}
          </div>

          <TurnstileWidget
            action="signup"
            onTokenChange={handleTurnstileToken}
            resetCounter={resetCounter}
          />
          {errors.turnstileToken && (
            <p className="text-xs text-rose-600">{errors.turnstileToken.message}</p>
          )}

          <Button type="submit" className="w-full" loading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
