"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckSquare,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TaskFormModal } from "@/components/tasks/TaskFormModal";
import { clientdeskService } from "@/lib/services/clientdeskService";
import { getErrorMessage } from "@/lib/services/errors";
import { formatDate, isTaskOverdue, isTaskUpcoming } from "@/lib/utils/cn";
import { useUserProfile } from "@/components/layout/UserProfileContext";
import type {
  SortDirection,
  Task,
  TaskPriority,
  TaskStatus,
} from "@/types/crm";

export function TasksView() {
  const { profile } = useUserProfile();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<TaskStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = React.useState<TaskPriority | "ALL">("ALL");
  const [sortDir, setSortDir] = React.useState<SortDirection>("asc");

  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [hasClients, setHasClients] = React.useState<boolean>(true);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = React.useState<Task | null>(null);
  const [deleteLoading, setDeleteLoading] = React.useState(false);

  const loadTasks = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [taskList, clientList] = await Promise.all([
        clientdeskService.listTasks({
          search,
          status: statusFilter,
          priority: priorityFilter,
          sortDir,
        }),
        clientdeskService.listAllClients(),
      ]);
      setTasks(taskList);
      setHasClients(clientList.length > 0);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load tasks."));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, sortDir]);

  React.useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await clientdeskService.updateTaskStatus(taskId, status);
      await loadTasks();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update task status."));
    }
  };

  const handlePriorityChange = async (taskId: string, priority: TaskPriority) => {
    try {
      await clientdeskService.updateTaskPriority(taskId, priority);
      await loadTasks();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update task priority."));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTask) return;
    setDeleteLoading(true);
    try {
      await clientdeskService.deleteTask(deletingTask.id);
      setDeletingTask(null);
      await loadTasks();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete task."));
      setDeletingTask(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const overdueCount = tasks.filter((t) => isTaskOverdue(t)).length;
  const upcomingCount = tasks.filter((t) => isTaskUpcoming(t)).length;
  const hasFilters =
    search.trim() !== "" || statusFilter !== "ALL" || priorityFilter !== "ALL";

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Organize client follow-ups, priorities, and due dates"
        action={
          <Button
            onClick={() => {
              setEditingTask(null);
              setFormOpen(true);
            }}
            disabled={!hasClients}
            title={!hasClients ? "Create a client before adding tasks" : undefined}
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            New task
          </Button>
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

      {/* Summary Strip */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-900/[0.08] bg-white px-3 py-1.5 text-xs text-slate-600 shadow-2xs">
          <span className="font-medium tabular-nums text-slate-900">{tasks.length}</span>
          <span>shown</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-900/[0.08] bg-white px-3 py-1.5 text-xs text-slate-600 shadow-2xs">
          <Clock className="h-3.5 w-3.5 text-indigo-600" strokeWidth={1.5} aria-hidden="true" />
          <span className="font-medium tabular-nums text-slate-900">{upcomingCount}</span>
          <span>upcoming</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-900/[0.08] bg-white px-3 py-1.5 text-xs text-slate-600 shadow-2xs">
          <AlertCircle
            strokeWidth={1.5}
            className={overdueCount > 0 ? "h-3.5 w-3.5 text-rose-600" : "h-3.5 w-3.5 text-slate-400"}
            aria-hidden="true"
          />
          <span className={overdueCount > 0 ? "font-medium tabular-nums text-rose-600" : "font-medium tabular-nums text-slate-900"}>
            {overdueCount}
          </span>
          <span>overdue</span>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks"
              aria-label="Search tasks"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TaskStatus | "ALL")}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="ALL">All statuses</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | "ALL")}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="ALL">All priorities</option>
              <option value="HIGH">High priority</option>
              <option value="MEDIUM">Medium priority</option>
              <option value="LOW">Low priority</option>
            </select>

            <Button
              variant="outline"
              size="md"
              onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              title="Toggle due date sort order"
              className="col-span-2 sm:col-span-1 justify-center"
            >
              {sortDir === "asc" ? (
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Due date
            </Button>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPriorityFilter("ALL");
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Task List */}
      {loading && tasks.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          Loading tasks...
        </Card>
      ) : !hasClients ? (
        <EmptyState
          icon={CheckSquare}
          title="Add a client first"
          description="Tasks must be linked to a client record. Create your first client to start scheduling follow-ups."
          action={
            <Link href="/clients">
              <Button>Go to Clients</Button>
            </Link>
          }
        />
      ) : tasks.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={Search}
            title="No matching tasks"
            description="No tasks matched your current search or filters."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPriorityFilter("ALL");
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={CheckSquare}
            title="No tasks yet"
            description="Create a follow-up task to stay on top of client commitments."
            action={
              <Button
                onClick={() => {
                  setEditingTask(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create your first task
              </Button>
            }
          />
        )
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const upcoming = isTaskUpcoming(task);
              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={
                          task.status === "COMPLETED"
                            ? "text-sm font-medium text-slate-400 line-through"
                            : "text-sm font-medium text-slate-900"
                        }
                      >
                        {task.title}
                      </span>
                      {overdue && <Badge tone="rose">Overdue</Badge>}
                      {!overdue && upcoming && <Badge tone="indigo">Upcoming</Badge>}
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-500">{task.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>
                        Client:{" "}
                        <Link
                          href={`/clients/${task.clientId}`}
                          className="font-medium text-indigo-600 hover:underline"
                        >
                          {task.clientName ?? "View client"}
                        </Link>
                      </span>
                      <span>
                        Due: {formatDate(task.dueDate, profile?.dateFormat)}
                      </span>
                      <span>
                        Created: {formatDate(task.createdAt, profile?.dateFormat)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <div className="flex flex-1 items-center gap-2 sm:flex-initial">
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task.id, e.target.value as TaskStatus)
                        }
                        className="flex-1 sm:flex-initial rounded-lg border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                      </select>

                      <select
                        aria-label={`Priority for ${task.title}`}
                        value={task.priority}
                        onChange={(e) =>
                          handlePriorityChange(task.id, e.target.value as TaskPriority)
                        }
                        className="flex-1 sm:flex-initial rounded-lg border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTask(task);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${task.title}`}
                        title="Edit task"
                        className="rounded-lg p-2 sm:p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingTask(task)}
                        aria-label={`Delete ${task.title}`}
                        title="Delete task"
                        className="rounded-lg p-2 sm:p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <TaskFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        initialTask={editingTask}
        onSuccess={() => {
          void loadTasks();
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="Delete task"
        description={
          deletingTask
            ? `Are you sure you want to delete "${deletingTask.title}"?`
            : ""
        }
      />
    </div>
  );
}
