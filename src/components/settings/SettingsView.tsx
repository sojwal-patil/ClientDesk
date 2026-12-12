"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Database, LogOut, RotateCcw, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  clientdeskService,
  getDataProviderMode,
} from "@/lib/services/clientdeskService";
import { authService } from "@/lib/services/authService";
import { getErrorMessage } from "@/lib/services/errors";
import {
  userProfileFormSchema,
  type UserProfileFormValues,
} from "@/lib/validations/crm";
import { useUserProfile } from "@/components/layout/UserProfileContext";

export function SettingsView() {
  const router = useRouter();
  const { setProfile } = useUserProfile();
  const providerMode = getDataProviderMode();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);
  const [workspaceBusy, setWorkspaceBusy] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      role: "",
      companyName: "",
      dateFormat: "MMM d, yyyy",
      defaultPageSize: 10,
    },
  });

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    clientdeskService
      .getUserProfile()
      .then((loaded) => {
        if (!active) return;
        setProfile(loaded);
        reset({
          fullName: loaded.fullName,
          email: loaded.email,
          role: loaded.role,
          companyName: loaded.companyName,
          dateFormat: loaded.dateFormat,
          defaultPageSize: loaded.defaultPageSize,
        });
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Unable to load settings."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset, setProfile]);

  const onSubmit = async (values: UserProfileFormValues) => {
    setError(null);
    setSavedMessage(null);
    try {
      const updated = await clientdeskService.updateUserProfile(values);
      setProfile(updated);
      setSavedMessage("Profile and preferences saved.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save settings."));
    }
  };

  const handleLoadSampleData = async () => {
    if (!clientdeskService.seedSampleWorkspace) return;
    setWorkspaceBusy(true);
    setError(null);
    setSavedMessage(null);
    try {
      await clientdeskService.seedSampleWorkspace();
      setSavedMessage("Loaded sample clients, tasks, notes, and activity into local storage.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load sample data."));
    } finally {
      setWorkspaceBusy(false);
    }
  };

  const handleResetWorkspace = async () => {
    if (!clientdeskService.resetLocalWorkspace) return;
    setWorkspaceBusy(true);
    setError(null);
    setSavedMessage(null);
    try {
      await clientdeskService.resetLocalWorkspace();
      setResetConfirmOpen(false);
      setSavedMessage("Cleared all local workspace records.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to clear workspace."));
    } finally {
      setWorkspaceBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your profile details, display preferences, and Phase 1 data adapter context."
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {savedMessage && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>User Profile & Preferences</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500">
                  These preferences control your sidebar identity, date formatting, and default table pagination.
                </p>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-sm text-slate-500">Loading profile...</p>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="settings-fullName" className="block text-xs font-medium text-slate-700">
                        Full name
                      </label>
                      <input
                        id="settings-fullName"
                        type="text"
                        {...register("fullName")}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="settings-email" className="block text-xs font-medium text-slate-700">
                        Email address
                      </label>
                      <input
                        id="settings-email"
                        type="email"
                        {...register("email")}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="settings-role" className="block text-xs font-medium text-slate-700">
                        Role
                      </label>
                      <input
                        id="settings-role"
                        type="text"
                        {...register("role")}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {errors.role && (
                        <p className="mt-1 text-xs text-rose-600">{errors.role.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="settings-company" className="block text-xs font-medium text-slate-700">
                        Workspace / Company name
                      </label>
                      <input
                        id="settings-company"
                        type="text"
                        {...register("companyName")}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="settings-dateFormat" className="block text-xs font-medium text-slate-700">
                        Date format
                      </label>
                      <select
                        id="settings-dateFormat"
                        {...register("dateFormat")}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="MMM d, yyyy">Dec 9, 2026</option>
                        <option value="yyyy-MM-dd">2026-12-09</option>
                        <option value="dd/MM/yyyy">09/12/2026</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="settings-pageSize" className="block text-xs font-medium text-slate-700">
                        Clients per page
                      </label>
                      <select
                        id="settings-pageSize"
                        {...register("defaultPageSize", { valueAsNumber: true })}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value={10}>10 rows</option>
                        <option value={20}>20 rows</option>
                        <option value={50}>50 rows</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-slate-100 pt-4">
                    <Button type="submit" loading={isSubmitting}>
                      Save settings
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Development Context & Data Adapter Card */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <CardTitle>Data Provider Context</CardTitle>
              </div>
              <Badge tone={providerMode === "api" ? "emerald" : "indigo"}>
                {providerMode === "api" ? "Express API" : "Dev Local Adapter"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600 leading-relaxed">
              {providerMode === "local" ? (
                <>
                  <p>
                    <strong className="font-medium text-slate-900">
                      Phase 1 Development Mode:
                    </strong>{" "}
                    Records are currently stored in your browser&apos;s{" "}
                    <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
                      localStorage
                    </code>{" "}
                    via the separated development adapter (not PostgreSQL).
                  </p>
                  <p>
                    User authentication and PostgreSQL persistence will be connected
                    via the Express.js backend in Phase 2 by setting{" "}
                    <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
                      NEXT_PUBLIC_DATA_PROVIDER=api
                    </code>
                    .
                  </p>
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-center"
                      onClick={handleLoadSampleData}
                      loading={workspaceBusy}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Load sample CRM data
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-center text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => setResetConfirmOpen(true)}
                      disabled={workspaceBusy}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Clear local workspace
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p>
                    <strong className="font-medium text-slate-900">
                      Authenticated Session Active:
                    </strong>{" "}
                    Your account, clients, tasks, notes, and activity are persisted
                    in PostgreSQL and isolated to your user account via HTTP-only
                    session cookies.
                  </p>
                  <div className="border-t border-slate-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-center"
                      onClick={async () => {
                        await authService.logout();
                        setProfile(null);
                        router.push("/login");
                        router.refresh();
                      }}
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Sign out
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetWorkspace}
        loading={workspaceBusy}
        confirmLabel="Clear workspace"
        title="Clear local workspace"
        description="This will remove all clients, tasks, notes, and activity from your local browser storage. Your profile preferences will be preserved."
      />
    </div>
  );
}
