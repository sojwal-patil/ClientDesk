"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { clientFormSchema, type ClientFormValues } from "@/lib/validations/crm";
import { clientdeskService } from "@/lib/services/clientdeskService";
import { getErrorMessage } from "@/lib/services/errors";
import type { Client } from "@/types/crm";

interface ClientFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (client: Client) => void;
  initialClient?: Client | null;
}

const DEFAULT_VALUES: ClientFormValues = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  jobTitle: "",
  status: "LEAD",
  source: "",
  notes: "",
};

const SOURCE_SUGGESTIONS = [
  "Inbound Website",
  "Referral",
  "LinkedIn",
  "Conference",
  "Partner Network",
  "Outbound",
];

export function ClientFormModal({
  open,
  onClose,
  onSuccess,
  initialClient,
}: ClientFormModalProps) {
  const isEdit = Boolean(initialClient);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  React.useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    if (initialClient) {
      reset({
        fullName: initialClient.fullName,
        email: initialClient.email,
        phone: initialClient.phone,
        company: initialClient.company,
        jobTitle: initialClient.jobTitle,
        status: initialClient.status,
        source: initialClient.source,
        notes: initialClient.notes,
      });
    } else {
      reset(DEFAULT_VALUES);
    }
  }, [open, initialClient, reset]);

  const onSubmit = async (values: ClientFormValues) => {
    setSubmitError(null);
    try {
      const saved = isEdit && initialClient
        ? await clientdeskService.updateClient(initialClient.id, values)
        : await clientdeskService.createClient(values);
      onSuccess(saved);
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Failed to save client."));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit client" : "Add new client"}
      description={
        isEdit
          ? "Update contact details, status, and account notes."
          : "Create a client or lead record in your workspace."
      }
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="client-fullName" className="block text-xs font-medium text-slate-700">
              Full name <span className="text-rose-500">*</span>
            </label>
            <input
              id="client-fullName"
              type="text"
              placeholder="Client full name"
              {...register("fullName")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="client-email" className="block text-xs font-medium text-slate-700">
              Email address <span className="text-rose-500">*</span>
            </label>
            <input
              id="client-email"
              type="email"
              placeholder="client@company.com"
              {...register("email")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="client-phone" className="block text-xs font-medium text-slate-700">
              Phone number
            </label>
            <input
              id="client-phone"
              type="tel"
              placeholder="+91 98201 45120"
              {...register("phone")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="client-status" className="block text-xs font-medium text-slate-700">
              Status <span className="text-rose-500">*</span>
            </label>
            <select
              id="client-status"
              {...register("status")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="LEAD">Lead</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-xs text-rose-600">{errors.status.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="client-company" className="block text-xs font-medium text-slate-700">
              Company
            </label>
            <input
              id="client-company"
              type="text"
              placeholder="Company name"
              {...register("company")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.company && (
              <p className="mt-1 text-xs text-rose-600">{errors.company.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="client-jobTitle" className="block text-xs font-medium text-slate-700">
              Job title
            </label>
            <input
              id="client-jobTitle"
              type="text"
              placeholder="VP of Operations"
              {...register("jobTitle")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.jobTitle && (
              <p className="mt-1 text-xs text-rose-600">{errors.jobTitle.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="client-source" className="block text-xs font-medium text-slate-700">
            Lead source
          </label>
          <input
            id="client-source"
            type="text"
            list="client-source-options"
            placeholder="Referral, Inbound Website, Conference..."
            {...register("source")}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <datalist id="client-source-options">
            {SOURCE_SUGGESTIONS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {errors.source && (
            <p className="mt-1 text-xs text-rose-600">{errors.source.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="client-notes" className="block text-xs font-medium text-slate-700">
            Notes
          </label>
          <textarea
            id="client-notes"
            rows={3}
            placeholder="Key context, preferences, or account summary..."
            {...register("notes")}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.notes && (
            <p className="mt-1 text-xs text-rose-600">{errors.notes.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Save changes" : "Create client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
