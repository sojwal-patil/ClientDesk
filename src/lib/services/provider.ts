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

export interface ClientDetailResult {
  client: Client;
  tasks: Task[];
  notes: Note[];
  activities: Activity[];
}

export interface ClientDeskDataProvider {
  readonly mode: "local" | "api";

  // Dashboard
  getDashboardSummary(): Promise<DashboardSummary>;

  // Clients
  listClients(params?: ClientQueryParams): Promise<PaginatedResult<Client>>;
  listAllClients(): Promise<Client[]>;
  getClientDetail(id: string): Promise<ClientDetailResult>;
  createClient(input: ClientFormValues): Promise<Client>;
  updateClient(id: string, input: ClientFormValues): Promise<Client>;
  deleteClient(id: string): Promise<void>;

  // Notes (client-scoped)
  addClientNote(clientId: string, input: NoteFormValues): Promise<Note>;
  deleteClientNote(clientId: string, noteId: string): Promise<void>;

  // Tasks
  listTasks(params?: TaskQueryParams): Promise<Task[]>;
  createTask(input: TaskFormValues): Promise<Task>;
  updateTask(id: string, input: TaskFormValues): Promise<Task>;
  updateTaskStatus(id: string, status: TaskStatus): Promise<Task>;
  updateTaskPriority(id: string, priority: TaskPriority): Promise<Task>;
  deleteTask(id: string): Promise<void>;

  // Activity
  listActivities(params?: ActivityQueryParams): Promise<Activity[]>;

  // User & Settings
  getUserProfile(): Promise<UserProfile>;
  updateUserProfile(input: UserProfileFormValues): Promise<UserProfile>;

  // Development workspace utilities (local adapter only; no-op or unsupported in API mode)
  resetLocalWorkspace?(): Promise<void>;
  seedSampleWorkspace?(): Promise<void>;
}
