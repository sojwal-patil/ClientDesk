import type {
  Activity,
  ActivityQueryParams,
  ActivityType,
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
import { isTaskOverdue, isTaskUpcoming } from "@/lib/utils/cn";

const STORAGE_KEY = "clientdesk_dev_store_v1";
const DEV_USER_ID = "dev-user-1";

interface LocalStoreState {
  profile: UserProfile;
  clients: Client[];
  tasks: Task[];
  notes: Note[];
  activities: Activity[];
}

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function defaultProfile(): UserProfile {
  return {
    id: DEV_USER_ID,
    email: "user@clientdesk.local",
    emailVerified: null,
    fullName: "Workspace User",
    role: "Account Manager",
    companyName: "ClientDesk Workspace",
    dateFormat: "MMM d, yyyy",
    defaultPageSize: 10,
    updatedAt: new Date().toISOString(),
  };
}

function emptyState(): LocalStoreState {
  return {
    profile: defaultProfile(),
    clients: [],
    tasks: [],
    notes: [],
    activities: [],
  };
}

let memoryFallback: LocalStoreState = emptyState();

function readStore(): LocalStoreState {
  if (typeof window === "undefined") {
    return memoryFallback;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = emptyState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    return {
      profile: parsed.profile ?? defaultProfile(),
      clients: Array.isArray(parsed.clients) ? parsed.clients : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
    };
  } catch {
    return memoryFallback;
  }
}

function writeStore(state: LocalStoreState): void {
  memoryFallback = state;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

function recordActivity(
  state: LocalStoreState,
  params: {
    type: ActivityType;
    description: string;
    clientId: string | null;
    clientName: string | null;
  }
): void {
  const entry: Activity = {
    id: createId("act"),
    ownerId: state.profile.id,
    clientId: params.clientId,
    clientName: params.clientName,
    type: params.type,
    description: params.description,
    createdAt: new Date().toISOString(),
  };
  state.activities.unshift(entry);
}

/**
 * Phase 1 Development Data Adapter (browser localStorage + in-memory SSR fallback).
 * Clearly separated from PostgreSQL/Prisma so Phase 2 Express.js API integration
 * can replace it via NEXT_PUBLIC_DATA_PROVIDER="api" without touching UI components.
 */
export const localAdapter: ClientDeskDataProvider = {
  mode: "local",

  async getDashboardSummary(): Promise<DashboardSummary> {
    const state = readStore();
    const clientMap = new Map(state.clients.map((c) => [c.id, c.fullName]));

    const activeClients = state.clients.filter((c) => c.status === "ACTIVE").length;
    const newLeads = state.clients.filter((c) => c.status === "LEAD").length;
    const inactiveClients = state.clients.filter((c) => c.status === "INACTIVE").length;

    const tasksWithClient = state.tasks.map((t) => ({
      ...t,
      clientName: clientMap.get(t.clientId) ?? "Unknown client",
    }));

    const pendingTasks = tasksWithClient.filter((t) => t.status !== "COMPLETED").length;
    const overdueTasksCount = tasksWithClient.filter((t) => isTaskOverdue(t)).length;

    const upcomingFollowUps = tasksWithClient
      .filter((t) => t.status !== "COMPLETED" && (isTaskUpcoming(t) || isTaskOverdue(t)))
      .sort((a, b) => {
        const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      })
      .slice(0, 6);

    const recentActivity = [...state.activities]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    return {
      totalClients: state.clients.length,
      activeClients,
      newLeads,
      inactiveClients,
      pendingTasks,
      overdueTasksCount,
      upcomingFollowUps,
      recentActivity,
      statusDistribution: {
        LEAD: newLeads,
        ACTIVE: activeClients,
        INACTIVE: inactiveClients,
      },
    };
  },

  async listClients(params: ClientQueryParams = {}): Promise<PaginatedResult<Client>> {
    const state = readStore();
    const search = (params.search ?? "").trim().toLowerCase();
    const status = params.status ?? "ALL";
    const sortBy = params.sortBy ?? "updatedAt";
    const sortDir = params.sortDir ?? "desc";
    const pageSize = Math.max(1, params.pageSize ?? state.profile.defaultPageSize ?? 10);

    let filtered = state.clients.filter((client) => {
      if (status !== "ALL" && client.status !== status) return false;
      if (!search) return true;
      return (
        client.fullName.toLowerCase().includes(search) ||
        client.email.toLowerCase().includes(search) ||
        client.company.toLowerCase().includes(search)
      );
    });

    filtered = [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "createdAt" || sortBy === "updatedAt") {
        return (new Date(a[sortBy]).getTime() - new Date(b[sortBy]).getTime()) * dir;
      }
      return a[sortBy].localeCompare(b[sortBy]) * dir;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
    const start = (page - 1) * pageSize;

    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
    };
  },

  async listAllClients(): Promise<Client[]> {
    const state = readStore();
    return [...state.clients].sort((a, b) => a.fullName.localeCompare(b.fullName));
  },

  async getClientDetail(id: string): Promise<ClientDetailResult> {
    const state = readStore();
    const client = state.clients.find((c) => c.id === id);
    if (!client) {
      throw new ServiceError("Client not found.", "NOT_FOUND", 404);
    }

    const tasks = state.tasks
      .filter((t) => t.clientId === id)
      .map((t) => ({ ...t, clientName: client.fullName }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const notes = state.notes
      .filter((n) => n.clientId === id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const activities = state.activities
      .filter((a) => a.clientId === id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return { client, tasks, notes, activities };
  },

  async createClient(input: ClientFormValues): Promise<Client> {
    const state = readStore();
    const normalizedEmail = input.email.trim().toLowerCase();
    const duplicate = state.clients.find(
      (c) => c.email.trim().toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      throw new ServiceError(
        `A client with email "${input.email}" already exists.`,
        "DUPLICATE_EMAIL",
        409
      );
    }

    const now = new Date().toISOString();
    const client: Client = {
      id: createId("cli"),
      ownerId: state.profile.id,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      company: input.company.trim(),
      jobTitle: input.jobTitle.trim(),
      status: input.status,
      source: input.source.trim(),
      notes: input.notes.trim(),
      createdAt: now,
      updatedAt: now,
    };

    state.clients.unshift(client);
    recordActivity(state, {
      type: "CLIENT_CREATED",
      clientId: client.id,
      clientName: client.fullName,
      description: `Added client ${client.fullName}${client.company ? ` (${client.company})` : ""} as ${client.status}.`,
    });

    writeStore(state);
    return client;
  },

  async updateClient(id: string, input: ClientFormValues): Promise<Client> {
    const state = readStore();
    const index = state.clients.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new ServiceError("Client not found.", "NOT_FOUND", 404);
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const duplicate = state.clients.find(
      (c) => c.id !== id && c.email.trim().toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      throw new ServiceError(
        `Another client already uses "${input.email}".`,
        "DUPLICATE_EMAIL",
        409
      );
    }

    const previous = state.clients[index]!;
    const updated: Client = {
      ...previous,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      company: input.company.trim(),
      jobTitle: input.jobTitle.trim(),
      status: input.status,
      source: input.source.trim(),
      notes: input.notes.trim(),
      updatedAt: new Date().toISOString(),
    };

    state.clients[index] = updated;
    const statusChanged = previous.status !== updated.status;
    recordActivity(state, {
      type: "CLIENT_UPDATED",
      clientId: updated.id,
      clientName: updated.fullName,
      description: statusChanged
        ? `Updated ${updated.fullName} (status changed from ${previous.status} to ${updated.status}).`
        : `Updated client details for ${updated.fullName}.`,
    });

    writeStore(state);
    return updated;
  },

  async deleteClient(id: string): Promise<void> {
    const state = readStore();
    const target = state.clients.find((c) => c.id === id);
    if (!target) {
      throw new ServiceError("Client not found.", "NOT_FOUND", 404);
    }

    state.clients = state.clients.filter((c) => c.id !== id);
    state.tasks = state.tasks.filter((t) => t.clientId !== id);
    state.notes = state.notes.filter((n) => n.clientId !== id);

    recordActivity(state, {
      type: "CLIENT_DELETED",
      clientId: null,
      clientName: target.fullName,
      description: `Deleted client ${target.fullName} and associated records.`,
    });

    writeStore(state);
  },

  async addClientNote(clientId: string, input: NoteFormValues): Promise<Note> {
    const state = readStore();
    const client = state.clients.find((c) => c.id === clientId);
    if (!client) {
      throw new ServiceError("Client not found.", "NOT_FOUND", 404);
    }

    const now = new Date().toISOString();
    const note: Note = {
      id: createId("note"),
      ownerId: state.profile.id,
      clientId,
      content: input.content.trim(),
      createdAt: now,
      updatedAt: now,
    };

    state.notes.unshift(note);
    recordActivity(state, {
      type: "NOTE_ADDED",
      clientId: client.id,
      clientName: client.fullName,
      description: `Added a note for ${client.fullName}: "${note.content.slice(0, 80)}${note.content.length > 80 ? "..." : ""}"`,
    });

    writeStore(state);
    return note;
  },

  async deleteClientNote(clientId: string, noteId: string): Promise<void> {
    const state = readStore();
    const client = state.clients.find((c) => c.id === clientId);
    const note = state.notes.find((n) => n.id === noteId && n.clientId === clientId);
    if (!note) {
      throw new ServiceError("Note not found.", "NOT_FOUND", 404);
    }

    state.notes = state.notes.filter((n) => n.id !== noteId);
    recordActivity(state, {
      type: "NOTE_DELETED",
      clientId: client?.id ?? null,
      clientName: client?.fullName ?? null,
      description: `Removed a note${client ? ` from ${client.fullName}` : ""}.`,
    });

    writeStore(state);
  },

  async listTasks(params: TaskQueryParams = {}): Promise<Task[]> {
    const state = readStore();
    const clientMap = new Map(state.clients.map((c) => [c.id, c.fullName]));
    const search = (params.search ?? "").trim().toLowerCase();
    const status = params.status ?? "ALL";
    const priority = params.priority ?? "ALL";
    const sortDir = params.sortDir ?? "asc";

    const filtered = state.tasks
      .filter((task) => {
        if (params.clientId && task.clientId !== params.clientId) return false;
        if (status !== "ALL" && task.status !== status) return false;
        if (priority !== "ALL" && task.priority !== priority) return false;
        if (!search) return true;
        const clientName = (clientMap.get(task.clientId) ?? "").toLowerCase();
        return (
          task.title.toLowerCase().includes(search) ||
          task.description.toLowerCase().includes(search) ||
          clientName.includes(search)
        );
      })
      .map((t) => ({
        ...t,
        clientName: clientMap.get(t.clientId) ?? "Unknown client",
      }));

    return filtered.sort((a, b) => {
      const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
      if (da === db) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return sortDir === "asc" ? da - db : db - da;
    });
  },

  async createTask(input: TaskFormValues): Promise<Task> {
    const state = readStore();
    const client = state.clients.find((c) => c.id === input.clientId);
    if (!client) {
      throw new ServiceError("Selected client does not exist.", "NOT_FOUND", 404);
    }

    const now = new Date().toISOString();
    const task: Task = {
      id: createId("tsk"),
      ownerId: state.profile.id,
      clientId: client.id,
      clientName: client.fullName,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate ? new Date(input.dueDate).toISOString() : null,
      completedAt: input.status === "COMPLETED" ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    state.tasks.unshift(task);
    recordActivity(state, {
      type: task.status === "COMPLETED" ? "TASK_COMPLETED" : "TASK_CREATED",
      clientId: client.id,
      clientName: client.fullName,
      description: `Created task "${task.title}" for ${client.fullName} (${task.priority} priority).`,
    });

    writeStore(state);
    return task;
  },

  async updateTask(id: string, input: TaskFormValues): Promise<Task> {
    const state = readStore();
    const index = state.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new ServiceError("Task not found.", "NOT_FOUND", 404);
    }
    const client = state.clients.find((c) => c.id === input.clientId);
    if (!client) {
      throw new ServiceError("Selected client does not exist.", "NOT_FOUND", 404);
    }

    const previous = state.tasks[index]!;
    const now = new Date().toISOString();
    const completedAt =
      input.status === "COMPLETED"
        ? previous.completedAt ?? now
        : null;

    const updated: Task = {
      ...previous,
      clientId: client.id,
      clientName: client.fullName,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate ? new Date(input.dueDate).toISOString() : null,
      completedAt,
      updatedAt: now,
    };

    state.tasks[index] = updated;
    const justCompleted = previous.status !== "COMPLETED" && updated.status === "COMPLETED";
    recordActivity(state, {
      type: justCompleted ? "TASK_COMPLETED" : "TASK_UPDATED",
      clientId: client.id,
      clientName: client.fullName,
      description: justCompleted
        ? `Completed task "${updated.title}" for ${client.fullName}.`
        : `Updated task "${updated.title}" for ${client.fullName}.`,
    });

    writeStore(state);
    return updated;
  },

  async updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
    const state = readStore();
    const index = state.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new ServiceError("Task not found.", "NOT_FOUND", 404);
    }
    const previous = state.tasks[index]!;
    const client = state.clients.find((c) => c.id === previous.clientId);
    const now = new Date().toISOString();

    const updated: Task = {
      ...previous,
      clientName: client?.fullName ?? "Unknown client",
      status,
      completedAt: status === "COMPLETED" ? previous.completedAt ?? now : null,
      updatedAt: now,
    };

    state.tasks[index] = updated;
    recordActivity(state, {
      type: status === "COMPLETED" ? "TASK_COMPLETED" : "TASK_UPDATED",
      clientId: client?.id ?? null,
      clientName: client?.fullName ?? null,
      description:
        status === "COMPLETED"
          ? `Completed task "${updated.title}"${client ? ` for ${client.fullName}` : ""}.`
          : `Changed status of "${updated.title}" to ${status.replace("_", " ")}.`,
    });

    writeStore(state);
    return updated;
  },

  async updateTaskPriority(id: string, priority: TaskPriority): Promise<Task> {
    const state = readStore();
    const index = state.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new ServiceError("Task not found.", "NOT_FOUND", 404);
    }
    const previous = state.tasks[index]!;
    const client = state.clients.find((c) => c.id === previous.clientId);
    const updated: Task = {
      ...previous,
      clientName: client?.fullName ?? "Unknown client",
      priority,
      updatedAt: new Date().toISOString(),
    };
    state.tasks[index] = updated;

    recordActivity(state, {
      type: "TASK_UPDATED",
      clientId: client?.id ?? null,
      clientName: client?.fullName ?? null,
      description: `Set priority of "${updated.title}" to ${priority}.`,
    });

    writeStore(state);
    return updated;
  },

  async deleteTask(id: string): Promise<void> {
    const state = readStore();
    const target = state.tasks.find((t) => t.id === id);
    if (!target) {
      throw new ServiceError("Task not found.", "NOT_FOUND", 404);
    }
    const client = state.clients.find((c) => c.id === target.clientId);
    state.tasks = state.tasks.filter((t) => t.id !== id);

    recordActivity(state, {
      type: "TASK_DELETED",
      clientId: client?.id ?? null,
      clientName: client?.fullName ?? null,
      description: `Deleted task "${target.title}"${client ? ` (${client.fullName})` : ""}.`,
    });

    writeStore(state);
  },

  async listActivities(params: ActivityQueryParams = {}): Promise<Activity[]> {
    const state = readStore();
    const search = (params.search ?? "").trim().toLowerCase();
    const type = params.type ?? "ALL";

    return state.activities
      .filter((activity) => {
        if (params.clientId && activity.clientId !== params.clientId) return false;
        if (type !== "ALL" && activity.type !== type) return false;
        if (!search) return true;
        return (
          activity.description.toLowerCase().includes(search) ||
          (activity.clientName ?? "").toLowerCase().includes(search)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getUserProfile(): Promise<UserProfile> {
    const state = readStore();
    return state.profile;
  },

  async updateUserProfile(input: UserProfileFormValues): Promise<UserProfile> {
    const state = readStore();
    const updated: UserProfile = {
      ...state.profile,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      role: input.role.trim(),
      companyName: input.companyName.trim(),
      dateFormat: input.dateFormat,
      defaultPageSize: input.defaultPageSize,
      updatedAt: new Date().toISOString(),
    };
    state.profile = updated;
    writeStore(state);
    return updated;
  },

  async resetLocalWorkspace(): Promise<void> {
    const state = readStore();
    writeStore({
      profile: state.profile,
      clients: [],
      tasks: [],
      notes: [],
      activities: [],
    });
  },

  async seedSampleWorkspace(): Promise<void> {
    const state = readStore();
    const now = Date.now();
    const day = 86400000;

    const c1: Client = {
      id: createId("cli"),
      ownerId: state.profile.id,
      fullName: "Sample Client 1",
      email: "client1@example.com",
      phone: "+91 98000 00001",
      company: "Company A",
      jobTitle: "VP of Operations",
      status: "ACTIVE",
      source: "Referral",
      notes: "Quarterly renewal scheduled. Prefers email summaries before Thursday syncs.",
      createdAt: new Date(now - 12 * day).toISOString(),
      updatedAt: new Date(now - 2 * day).toISOString(),
    };
    const c2: Client = {
      id: createId("cli"),
      ownerId: state.profile.id,
      fullName: "Sample Lead 1",
      email: "lead1@example.com",
      phone: "+91 98000 00002",
      company: "Company B",
      jobTitle: "Director of Procurement",
      status: "LEAD",
      source: "Inbound Website",
      notes: "Requested pricing tiers for a 15-seat team rollout.",
      createdAt: new Date(now - 5 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
    };
    const c3: Client = {
      id: createId("cli"),
      ownerId: state.profile.id,
      fullName: "Sample Client 2",
      email: "client2@example.com",
      phone: "+91 98000 00003",
      company: "Company C",
      jobTitle: "Head of Partnerships",
      status: "ACTIVE",
      source: "Partner Network",
      notes: "Onboarding completed last month. Evaluating reporting add-on.",
      createdAt: new Date(now - 20 * day).toISOString(),
      updatedAt: new Date(now - 3 * day).toISOString(),
    };
    const c4: Client = {
      id: createId("cli"),
      ownerId: state.profile.id,
      fullName: "Sample Client 3",
      email: "client3@example.com",
      phone: "+91 98000 00004",
      company: "Company D",
      jobTitle: "Managing Partner",
      status: "INACTIVE",
      source: "Conference",
      notes: "Paused engagement until Q3 budget cycle.",
      createdAt: new Date(now - 35 * day).toISOString(),
      updatedAt: new Date(now - 14 * day).toISOString(),
    };

    const tasks: Task[] = [
      {
        id: createId("tsk"),
        ownerId: state.profile.id,
        clientId: c2.id,
        clientName: c2.fullName,
        title: "Send 15-seat proposal & SLA breakdown",
        description: "Include annual vs monthly billing comparison.",
        priority: "HIGH",
        status: "TODO",
        dueDate: new Date(now + 2 * day).toISOString(),
        completedAt: null,
        createdAt: new Date(now - 2 * day).toISOString(),
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: createId("tsk"),
        ownerId: state.profile.id,
        clientId: c1.id,
        clientName: c1.fullName,
        title: "Prepare Q2 account review deck",
        description: "Summarize adoption metrics and open support tickets.",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
        dueDate: new Date(now - 1 * day).toISOString(),
        completedAt: null,
        createdAt: new Date(now - 4 * day).toISOString(),
        updatedAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: createId("tsk"),
        ownerId: state.profile.id,
        clientId: c3.id,
        clientName: c3.fullName,
        title: "Schedule reporting add-on walkthrough",
        description: "Coordinate 30-minute demo with the client team.",
        priority: "LOW",
        status: "COMPLETED",
        dueDate: new Date(now - 3 * day).toISOString(),
        completedAt: new Date(now - 2 * day).toISOString(),
        createdAt: new Date(now - 6 * day).toISOString(),
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
    ];

    const notes: Note[] = [
      {
        id: createId("note"),
        ownerId: state.profile.id,
        clientId: c1.id,
        content: "Confirmed client wants quarterly executive summaries sent every 1st Monday.",
        createdAt: new Date(now - 2 * day).toISOString(),
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: createId("note"),
        ownerId: state.profile.id,
        clientId: c2.id,
        content: "Discovery call went well; security questionnaire due next week.",
        createdAt: new Date(now - 1 * day).toISOString(),
        updatedAt: new Date(now - 1 * day).toISOString(),
      },
    ];

    const activities: Activity[] = [
      {
        id: createId("act"),
        ownerId: state.profile.id,
        clientId: c2.id,
        clientName: c2.fullName,
        type: "NOTE_ADDED",
        description: `Added a note for ${c2.fullName}: "Discovery call went well; security questionnaire due next week."`,
        createdAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: createId("act"),
        ownerId: state.profile.id,
        clientId: c3.id,
        clientName: c3.fullName,
        type: "TASK_COMPLETED",
        description: `Completed task "Schedule reporting add-on walkthrough" for ${c3.fullName}.`,
        createdAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: createId("act"),
        ownerId: state.profile.id,
        clientId: c2.id,
        clientName: c2.fullName,
        type: "TASK_CREATED",
        description: `Created task "Send 15-seat proposal & SLA breakdown" for ${c2.fullName} (HIGH priority).`,
        createdAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: createId("act"),
        ownerId: state.profile.id,
        clientId: c1.id,
        clientName: c1.fullName,
        type: "CLIENT_CREATED",
        description: `Added client ${c1.fullName} (${c1.company}) as ACTIVE.`,
        createdAt: new Date(now - 12 * day).toISOString(),
      },
    ];

    writeStore({
      profile: state.profile,
      clients: [c1, c2, c3, c4],
      tasks,
      notes,
      activities,
    });
  },
};
