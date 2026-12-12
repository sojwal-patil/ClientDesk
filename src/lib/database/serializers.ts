import type {
  Activity as PrismaActivity,
  Client as PrismaClientRow,
  Note as PrismaNote,
  Task as PrismaTask,
} from "@prisma/client";
import type { Activity, Client, Note, Task } from "@/types/crm";

export function serializeClient(row: PrismaClientRow): Client {
  return {
    id: row.id,
    ownerId: row.ownerId,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone ?? "",
    company: row.company ?? "",
    jobTitle: row.jobTitle ?? "",
    status: row.status,
    source: row.source ?? "",
    notes: row.notes ?? "",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function serializeTask(
  row: PrismaTask & { client?: { fullName: string } | null }
): Task {
  return {
    id: row.id,
    ownerId: row.ownerId,
    clientId: row.clientId,
    clientName: row.client?.fullName,
    title: row.title,
    description: row.description ?? "",
    priority: row.priority,
    status: row.status,
    dueDate: row.dueDate ? row.dueDate.toISOString() : null,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function serializeNote(row: PrismaNote): Note {
  return {
    id: row.id,
    ownerId: row.ownerId,
    clientId: row.clientId,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function serializeActivity(row: PrismaActivity): Activity {
  return {
    id: row.id,
    ownerId: row.ownerId,
    clientId: row.clientId,
    clientName: row.clientName,
    type: row.type,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
  };
}
