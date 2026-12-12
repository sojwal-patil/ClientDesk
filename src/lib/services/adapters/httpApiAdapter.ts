import type {
  Activity,
  ActivityQueryParams,
  Client,
  ClientQueryParams,
  DashboardSummary,
  Note,
  PaginatedResult,
  Task,
  TaskPriority,
  TaskQueryParams,
  TaskStatus,
  UserProfile,
} from "@/types/crm";
import type {
  ClientFormValues,
  NoteFormValues,
  TaskFormValues,
  UserProfileFormValues,
} from "@/lib/validations/crm";
import type { ClientDeskDataProvider, ClientDetailResult } from "@/lib/services/provider";
import { ServiceError } from "@/lib/services/errors";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 401 && typeof window !== "undefined") {
    const pathname = window.location.pathname;
    if (pathname !== "/login" && pathname !== "/register") {
      window.location.href = "/login";
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let code = "API_ERROR";
    try {
      const errBody = (await response.json()) as { message?: string; code?: string };
      if (errBody.message) message = errBody.message;
      if (errBody.code) code = errBody.code;
    } catch {
      // Ignore JSON parse failure on error responses
    }
    throw new ServiceError(message, code, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

function toQueryString(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      sp.set(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Phase 2 HTTP API Adapter for the separate Node.js + Express.js backend.
 * Activated by setting NEXT_PUBLIC_DATA_PROVIDER="api" and NEXT_PUBLIC_API_BASE_URL.
 */
export const httpApiAdapter: ClientDeskDataProvider = {
  mode: "api",

  getDashboardSummary() {
    return requestJson<DashboardSummary>("/dashboard/summary");
  },

  listClients(params: ClientQueryParams = {}) {
    const qs = toQueryString({
      search: params.search,
      status: params.status,
      sortBy: params.sortBy,
      sortDir: params.sortDir,
      page: params.page,
      pageSize: params.pageSize,
    });
    return requestJson<PaginatedResult<Client>>(`/clients${qs}`);
  },

  async listAllClients() {
    const res = await requestJson<PaginatedResult<Client>>("/clients?page=1&pageSize=200");
    return res.items;
  },

  getClientDetail(id: string) {
    return requestJson<ClientDetailResult>(`/clients/${encodeURIComponent(id)}`);
  },

  createClient(input: ClientFormValues) {
    return requestJson<Client>("/clients", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateClient(id: string, input: ClientFormValues) {
    return requestJson<Client>(`/clients/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  deleteClient(id: string) {
    return requestJson<void>(`/clients/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  addClientNote(clientId: string, input: NoteFormValues) {
    return requestJson<Note>(`/clients/${encodeURIComponent(clientId)}/notes`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  deleteClientNote(clientId: string, noteId: string) {
    return requestJson<void>(
      `/clients/${encodeURIComponent(clientId)}/notes/${encodeURIComponent(noteId)}`,
      { method: "DELETE" }
    );
  },

  listTasks(params: TaskQueryParams = {}) {
    const qs = toQueryString({
      search: params.search,
      status: params.status,
      priority: params.priority,
      clientId: params.clientId,
      sortDir: params.sortDir,
    });
    return requestJson<Task[]>(`/tasks${qs}`);
  },

  createTask(input: TaskFormValues) {
    return requestJson<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateTask(id: string, input: TaskFormValues) {
    return requestJson<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  updateTaskStatus(id: string, status: TaskStatus) {
    return requestJson<Task>(`/tasks/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  updateTaskPriority(id: string, priority: TaskPriority) {
    return requestJson<Task>(`/tasks/${encodeURIComponent(id)}/priority`, {
      method: "PATCH",
      body: JSON.stringify({ priority }),
    });
  },

  deleteTask(id: string) {
    return requestJson<void>(`/tasks/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  listActivities(params: ActivityQueryParams = {}) {
    const qs = toQueryString({
      search: params.search,
      type: params.type,
      clientId: params.clientId,
    });
    return requestJson<Activity[]>(`/activities${qs}`);
  },

  getUserProfile() {
    return requestJson<UserProfile>("/settings/profile");
  },

  updateUserProfile(input: UserProfileFormValues) {
    return requestJson<UserProfile>("/settings/profile", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
};
