export type ClientStatus = "LEAD" | "ACTIVE" | "INACTIVE";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "COMPLETED";

export type ActivityType =
  | "CLIENT_CREATED"
  | "CLIENT_UPDATED"
  | "CLIENT_DELETED"
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "TASK_COMPLETED"
  | "TASK_DELETED"
  | "NOTE_ADDED"
  | "NOTE_DELETED";

export interface UserProfile {
  id: string;
  email: string;
  emailVerified: string | null;
  fullName: string;
  role: string;
  companyName: string;
  dateFormat: "MMM d, yyyy" | "yyyy-MM-dd" | "dd/MM/yyyy";
  defaultPageSize: 10 | 20 | 50;
  updatedAt: string;
}

export interface Client {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  status: ClientStatus;
  source: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  ownerId: string;
  clientId: string;
  clientName?: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  ownerId: string;
  clientId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  ownerId: string;
  clientId: string | null;
  clientName: string | null;
  type: ActivityType;
  description: string;
  createdAt: string;
}

export type ClientSortField = "fullName" | "company" | "status" | "createdAt" | "updatedAt";
export type SortDirection = "asc" | "desc";

export interface ClientQueryParams {
  search?: string;
  status?: ClientStatus | "ALL";
  sortBy?: ClientSortField;
  sortDir?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TaskQueryParams {
  search?: string;
  status?: TaskStatus | "ALL";
  priority?: TaskPriority | "ALL";
  clientId?: string;
  sortDir?: SortDirection;
}

export interface ActivityQueryParams {
  search?: string;
  type?: ActivityType | "ALL";
  clientId?: string;
}

export interface DashboardSummary {
  totalClients: number;
  activeClients: number;
  newLeads: number;
  inactiveClients: number;
  pendingTasks: number;
  overdueTasksCount: number;
  upcomingFollowUps: Task[];
  recentActivity: Activity[];
  statusDistribution: {
    LEAD: number;
    ACTIVE: number;
    INACTIVE: number;
  };
}

export type DataProviderMode = "local" | "api";
