"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { TurnstileWidget } from "@/components/auth/TurnstileWidget";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { authService } from "@/lib/services/authService";
import { ServiceError, getErrorMessage } from "@/lib/services/errors";

export default function LoginPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = React.useState<string | null>(null);
  const [resendMessage, setResendMessage] = React.useState<string | null>(null);
  const [resending, setResending] = React.useState(false);
  const [demoLoading, setDemoLoading] = React.useState(false);
  const [resetCounter, setResetCounter] = React.useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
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

  const onSubmit = async (values: LoginInput) => {
    setSubmitError(null);
    setUnverifiedEmail(null);
    setResendMessage(null);
    try {
      await authService.login(values);
      router.push("/overview");
      router.refresh();
    } catch (error) {
      if (error instanceof ServiceError && error.code === "EMAIL_NOT_VERIFIED") {
        setUnverifiedEmail(values.email);
      }
      setSubmitError(getErrorMessage(error, "Unable to sign in."));
      setResetCounter((c) => c + 1);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedEmail) return;
    setResending(true);
    setResendMessage(null);
    try {
      const res = await authService.resendVerification(unverifiedEmail);
      setResendMessage(res.message);
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to resend verification email."));
    } finally {
      setResending(false);
    }
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    setSubmitError(null);
    try {
      await authService.startDemoSession();
      router.push("/overview");
      router.refresh();
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to start demo workspace."));
      setDemoLoading(false);
    }
  };

  return (
    <Card className="shadow-sm">
      <CardContent className="p-6 sm:p-7">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-slate-900">Sign in to ClientDesk</h1>
          <p className="mt-1 text-xs text-slate-500">
            Enter your email and password to access your workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 space-y-2"
            >
              <p>{submitError}</p>
              {unverifiedEmail && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleResendVerification}
                  loading={resending}
                >
                  Resend verification email
                </Button>
              )}
            </div>
          )}

          {resendMessage && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
            >
              {resendMessage}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700">
              Email address
            </label>
            <input
              id="login-email"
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
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register("password")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
            )}
          </div>

          <TurnstileWidget
            action="login"
            onTokenChange={handleTurnstileToken}
            resetCounter={resetCounter}
          />
          {errors.turnstileToken && (
            <p className="text-xs text-rose-600">{errors.turnstileToken.message}</p>
          )}

          <Button type="submit" className="w-full" loading={isSubmitting} disabled={demoLoading}>
            Sign in
          </Button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleDemoLogin}
          loading={demoLoading}
          disabled={isSubmitting}
        >
          Try live demo (no signup required)
        </Button>

        <p className="mt-5 text-center text-xs text-slate-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-indigo-600 hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
