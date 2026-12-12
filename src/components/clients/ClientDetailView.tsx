"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Activity as ActivityIcon,
  Building2,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Mail,
  MessageSquarePlus,
  Pencil,
  Phone,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  ClientStatusBadge,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { clientdeskService } from "@/lib/services/clientdeskService";
import type { ClientDetailResult } from "@/lib/services/provider";
import { getErrorMessage } from "@/lib/services/errors";
import { noteFormSchema, type NoteFormValues } from "@/lib/validations/crm";
import {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  isTaskOverdue,
} from "@/lib/utils/cn";
import { useUserProfile } from "@/components/layout/UserProfileContext";
import type { Note, Task } from "@/types/crm";

export function ClientDetailView({ clientId }: { clientId: string }) {
  const router = useRouter();
  const { profile } = useUserProfile();

  const [detail, setDetail] = React.useState<ClientDetailResult | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [editClientOpen, setEditClientOpen] = React.useState(false);
  const [deleteClientOpen, setDeleteClientOpen] = React.useState(false);
  const [deleteClientLoading, setDeleteClientLoading] = React.useState(false);

  const [taskModalOpen, setTaskModalOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  const [deletingNote, setDeletingNote] = React.useState<Note | null>(null);
  const [noteDeleteLoading, setNoteDeleteLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset: resetNoteForm,
    formState: { errors: noteErrors, isSubmitting: noteSubmitting },
  } = useForm<NoteFormValues>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: { content: "" },
  });

  const loadDetail = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clientdeskService.getClientDetail(clientId);
      setDetail(data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load client details."));
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  React.useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleDeleteClient = async () => {
    setDeleteClientLoading(true);
    try {
      await clientdeskService.deleteClient(clientId);
      router.push("/clients");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete client."));
      setDeleteClientLoading(false);
      setDeleteClientOpen(false);
    }
  };

  const handleAddNote = async (values: NoteFormValues) => {
    try {
      await clientdeskService.addClientNote(clientId, values);
      resetNoteForm();
      await loadDetail();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to add note."));
    }
  };

  const handleDeleteNote = async () => {
    if (!deletingNote) return;
    setNoteDeleteLoading(true);
    try {
      await clientdeskService.deleteClientNote(clientId, deletingNote.id);
      setDeletingNote(null);
      await loadDetail();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete note."));
      setNoteDeleteLoading(false);
    }
  };

  const handleToggleTaskStatus = async (task: Task) => {
    const nextStatus = task.status === "COMPLETED" ? "TODO" : "COMPLETED";
    try {
      await clientdeskService.updateTaskStatus(task.id, nextStatus);
      await loadDetail();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update task status."));
    }
  };

  if (loading && !detail) {
    return (
      <Card className="p-8 text-center text-sm text-slate-500">
        Loading client profile...
      </Card>
    );
  }

  if (error && !detail) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Client not found"
          breadcrumbs={[
            { label: "Clients", href: "/clients" },
            { label: "Details" },
          ]}
        />
        <Card className="p-6">
          <p className="text-sm text-rose-600">{error}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push("/clients")}
          >
            Back to clients
          </Button>
        </Card>
      </div>
    );
  }

  if (!detail) return null;

  const { client, tasks, notes, activities } = detail;

  return (
    <div>
      <PageHeader
        title={client.fullName}
        description={
          client.company
            ? `${client.jobTitle ? `${client.jobTitle} at ` : ""}${client.company}`
            : client.email
        }
        breadcrumbs={[
          { label: "Clients", href: "/clients" },
          { label: client.fullName },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setEditClientOpen(true)}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </Button>
            <Button
              variant="outline"
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={() => setDeleteClientOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </Button>
          </div>
        }
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Contact & Company Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Client Overview</CardTitle>
              <ClientStatusBadge status={client.status} />
            </CardHeader>
            <CardContent className="space-y-3.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Email</p>
                  <a
                    href={`mailto:${client.email}`}
                    className="break-all font-medium text-indigo-600 hover:underline"
                  >
                    {client.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="text-slate-900">{client.phone || "Not provided"}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500">Company & Role</p>
                  <p className="text-slate-900">{client.company || "Not provided"}</p>
                  {client.jobTitle && (
                    <p className="text-xs text-slate-500">{client.jobTitle}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500">Source</p>
                  <p className="text-slate-900">{client.source || "Not specified"}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t border-slate-100 pt-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <div className="space-y-1 text-xs text-slate-500">
                  <p>Created: {formatDate(client.createdAt, profile?.dateFormat)}</p>
                  <p>Updated: {formatDate(client.updatedAt, profile?.dateFormat)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
                {client.notes || "No account summary notes added yet."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right 2 Columns: Notes, Associated Tasks, Activity History */}
        <div className="space-y-6 lg:col-span-2">
          {/* Interaction Notes */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Interaction Notes</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500">
                  Log calls, meeting takeaways, and follow-up context.
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleSubmit(handleAddNote)} className="space-y-2.5" noValidate>
                <textarea
                  rows={2}
                  placeholder="Write an interaction note..."
                  aria-label="Add interaction note"
                  {...register("content")}
                  className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                {noteErrors.content && (
                  <p className="text-xs text-rose-600">{noteErrors.content.message}</p>
                )}
                <div className="flex justify-end">
                  <Button type="submit" size="sm" loading={noteSubmitting}>
                    <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add note
                  </Button>
                </div>
              </form>

              {notes.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
                  No interaction notes recorded for {client.fullName} yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {notes.map((note) => (
                    <li key={note.id} className="flex items-start justify-between gap-3 py-3">
                      <div className="space-y-1">
                        <p className="whitespace-pre-wrap text-sm text-slate-800">
                          {note.content}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDateTime(note.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDeletingNote(note)}
                        aria-label="Delete note"
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Associated Tasks */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Associated Tasks ({tasks.length})</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500">
                  Follow-ups and action items linked to {client.fullName}.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add task
              </Button>
            </CardHeader>
            <CardContent>
              {tasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
                  No tasks linked to this client yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {tasks.map((task) => {
                    const overdue = isTaskOverdue(task);
                    return (
                      <li
                        key={task.id}
                        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleTaskStatus(task)}
                            aria-label={
                              task.status === "COMPLETED"
                                ? `Mark "${task.title}" as To Do`
                                : `Mark "${task.title}" as Completed`
                            }
                            className="mt-0.5 text-slate-400 hover:text-indigo-600 cursor-pointer"
                          >
                            {task.status === "COMPLETED" ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>
                          <div>
                            <p
                              className={
                                task.status === "COMPLETED"
                                  ? "text-sm font-medium text-slate-400 line-through"
                                  : "text-sm font-medium text-slate-900"
                              }
                            >
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-xs text-slate-500">{task.description}</p>
                            )}
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <TaskStatusBadge status={task.status} />
                              <TaskPriorityBadge priority={task.priority} />
                              {task.dueDate && (
                                <span
                                  className={
                                    overdue
                                      ? "inline-flex items-center gap-1 text-xs font-medium text-rose-600"
                                      : "inline-flex items-center gap-1 text-xs text-slate-500"
                                  }
                                >
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  {overdue ? "Overdue · " : "Due "}
                                  {formatDate(task.dueDate, profile?.dateFormat)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingTask(task);
                            setTaskModalOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Activity History */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Activity History</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500">
                  Recorded events for this client.
                </p>
              </div>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
                  No activity recorded yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {activities.map((item) => (
                    <li key={item.id} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                        <ActivityIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-slate-800">{item.description}</p>
                        <p className="text-xs text-slate-400">
                          {formatRelativeTime(item.createdAt)} · {formatDateTime(item.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ClientFormModal
        open={editClientOpen}
        onClose={() => setEditClientOpen(false)}
        initialClient={client}
        onSuccess={() => {
          void loadDetail();
        }}
      />

      <TaskFormModal
        open={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        initialTask={editingTask}
        defaultClientId={client.id}
        onSuccess={() => {
          void loadDetail();
        }}
      />

      <ConfirmDialog
        open={deleteClientOpen}
        onClose={() => setDeleteClientOpen(false)}
        onConfirm={handleDeleteClient}
        loading={deleteClientLoading}
        title="Delete client"
        description={`Are you sure you want to delete ${client.fullName}? All associated tasks and notes will also be deleted.`}
      />

      <ConfirmDialog
        open={Boolean(deletingNote)}
        onClose={() => setDeletingNote(null)}
        onConfirm={handleDeleteNote}
        loading={noteDeleteLoading}
        title="Delete note"
        description="Are you sure you want to remove this interaction note?"
      />
    </div>
  );
}
