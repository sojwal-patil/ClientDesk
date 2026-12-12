"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { taskFormSchema, type TaskFormValues } from "@/lib/validations/crm";
import { clientdeskService } from "@/lib/services/clientdeskService";
import { getErrorMessage } from "@/lib/services/errors";
import { toDateInputValue } from "@/lib/utils/cn";
import type { Client, Task } from "@/types/crm";

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (task: Task) => void;
  initialTask?: Task | null;
  defaultClientId?: string;
}

export function TaskFormModal({
  open,
  onClose,
  onSuccess,
  initialTask,
  defaultClientId = "",
}: TaskFormModalProps) {
  const isEdit = Boolean(initialTask);
  const [clients, setClients] = React.useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      clientId: defaultClientId,
      priority: "MEDIUM",
      status: "TODO",
      dueDate: "",
    },
  });

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    setSubmitError(null);
    setLoadingClients(true);

    clientdeskService
      .listAllClients()
      .then((list) => {
        if (!active) return;
        setClients(list);
        if (initialTask) {
          reset({
            title: initialTask.title,
            description: initialTask.description,
            clientId: initialTask.clientId,
            priority: initialTask.priority,
            status: initialTask.status,
            dueDate: toDateInputValue(initialTask.dueDate),
          });
        } else {
          reset({
            title: "",
            description: "",
            clientId: defaultClientId || list[0]?.id || "",
            priority: "MEDIUM",
            status: "TODO",
            dueDate: "",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setSubmitError(getErrorMessage(err, "Unable to load clients."));
        }
      })
      .finally(() => {
        if (active) setLoadingClients(false);
      });

    return () => {
      active = false;
    };
  }, [open, initialTask, defaultClientId, reset]);

  const onSubmit = async (values: TaskFormValues) => {
    setSubmitError(null);
    try {
      const saved =
        isEdit && initialTask
          ? await clientdeskService.updateTask(initialTask.id, values)
          : await clientdeskService.createTask(values);
      onSuccess(saved);
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Failed to save task."));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit task" : "Create follow-up task"}
      description="Link a follow-up action item to a client with priority and due date."
      maxWidthClass="max-w-lg"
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

        <div>
          <label htmlFor="task-title" className="block text-xs font-medium text-slate-700">
            Task title <span className="text-rose-500">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            placeholder="Send Q2 renewal proposal"
            {...register("title")}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="task-clientId" className="block text-xs font-medium text-slate-700">
            Related client <span className="text-rose-500">*</span>
          </label>
          <select
            id="task-clientId"
            disabled={loadingClients || clients.length === 0}
            {...register("clientId")}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50 disabled:text-slate-500"
          >
            {clients.length === 0 ? (
              <option value="">No clients available — add a client first</option>
            ) : (
              clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.fullName}
                  {client.company ? ` (${client.company})` : ""}
                </option>
              ))
            )}
          </select>
          {errors.clientId && (
            <p className="mt-1 text-xs text-rose-600">{errors.clientId.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="task-priority" className="block text-xs font-medium text-slate-700">
              Priority
            </label>
            <select
              id="task-priority"
              {...register("priority")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div>
            <label htmlFor="task-status" className="block text-xs font-medium text-slate-700">
              Status
            </label>
            <select
              id="task-status"
              {...register("status")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <div>
            <label htmlFor="task-dueDate" className="block text-xs font-medium text-slate-700">
              Due date
            </label>
            <input
              id="task-dueDate"
              type="date"
              {...register("dueDate")}
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.dueDate && (
              <p className="mt-1 text-xs text-rose-600">{errors.dueDate.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="task-description" className="block text-xs font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="task-description"
            rows={3}
            placeholder="Details or next steps for this task..."
            {...register("description")}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={clients.length === 0}>
            {isEdit ? "Save changes" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
