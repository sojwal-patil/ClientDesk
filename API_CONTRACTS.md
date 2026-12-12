# ClientDesk — Phase 2 Express.js API Contracts

All frontend data access in ClientDesk goes through `src/lib/services/clientdeskService.ts` using the `ClientDeskDataProvider` interface (`src/lib/services/provider.ts`).

When `NEXT_PUBLIC_DATA_PROVIDER="api"`, the frontend uses `src/lib/services/adapters/httpApiAdapter.ts` targeting `NEXT_PUBLIC_API_BASE_URL` (default: `http://localhost:4000/api`).

## Conventions

- **Content-Type:** `application/json`
- **Timestamps:** ISO 8601 UTC strings (e.g., `"2026-12-09T11:30:00.000Z"`)
- **Ownership:** In Phase 2, all endpoints should scope queries and mutations to the authenticated `req.user.id` (`ownerId` in PostgreSQL).
- **Error Response Format:**
  ```json
  {
    "code": "DUPLICATE_EMAIL",
    "message": "A client with email \"elena@company.com\" already exists."
  }
  ```

---

## 1. Dashboard

### `GET /api/dashboard/summary`

Returns live aggregated metrics for the Overview dashboard.

**Response `200 OK`:**
```json
{
  "totalClients": 4,
  "activeClients": 2,
  "newLeads": 1,
  "inactiveClients": 1,
  "pendingTasks": 2,
  "overdueTasksCount": 1,
  "upcomingFollowUps": [
    {
      "id": "tsk_...",
      "ownerId": "usr_...",
      "clientId": "cli_...",
      "clientName": "Marcus Vance",
      "title": "Send 15-seat proposal & SLA breakdown",
      "description": "Include annual vs monthly billing comparison.",
      "priority": "HIGH",
      "status": "TODO",
      "dueDate": "2026-12-11T00:00:00.000Z",
      "completedAt": null,
      "createdAt": "2026-12-07T10:00:00.000Z",
      "updatedAt": "2026-12-07T10:00:00.000Z"
    }
  ],
  "recentActivity": [
    {
      "id": "act_...",
      "ownerId": "usr_...",
      "clientId": "cli_...",
      "clientName": "Marcus Vance",
      "type": "TASK_CREATED",
      "description": "Created task \"Send 15-seat proposal & SLA breakdown\" for Marcus Vance (HIGH priority).",
      "createdAt": "2026-12-07T10:00:00.000Z"
    }
  ],
  "statusDistribution": {
    "LEAD": 1,
    "ACTIVE": 2,
    "INACTIVE": 1
  }
}
```

---

## 2. Clients

### `GET /api/clients`

Lists paginated clients with search, status filtering, and sorting.

**Query Parameters:**
- `search` (string, optional): Matches `fullName`, `email`, or `company` (case-insensitive).
- `status` (`ALL` | `LEAD` | `ACTIVE` | `INACTIVE`, optional)
- `sortBy` (`fullName` | `company` | `status` | `createdAt` | `updatedAt`, default: `updatedAt`)
- `sortDir` (`asc` | `desc`, default: `desc`)
- `page` (number, default: `1`)
- `pageSize` (number, default: `10`)

**Response `200 OK`:**
```json
{
  "items": [
    {
      "id": "cli_...",
      "ownerId": "usr_...",
      "fullName": "Elena Rostova",
      "email": "elena@northstarlabs.io",
      "phone": "+1 (415) 555-0142",
      "company": "Northstar Labs",
      "jobTitle": "VP of Operations",
      "status": "ACTIVE",
      "source": "Referral",
      "notes": "Quarterly renewal scheduled.",
      "createdAt": "2026-12-01T10:00:00.000Z",
      "updatedAt": "2026-12-08T14:20:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 10,
  "totalPages": 1
}
```

### `GET /api/clients/:id`

Returns full client details along with associated tasks, notes, and activity history.

**Response `200 OK`:**
```json
{
  "client": { "...": "Client object" },
  "tasks": ["Task[]"],
  "notes": ["Note[]"],
  "activities": ["Activity[]"]
}
```
**Errors:** `404 Not Found` if client does not exist or does not belong to user.

### `POST /api/clients`

Creates a new client and records a `CLIENT_CREATED` activity event.

**Request Body:** (validated with `clientFormSchema`)
```json
{
  "fullName": "Elena Rostova",
  "email": "elena@northstarlabs.io",
  "phone": "+1 (415) 555-0142",
  "company": "Northstar Labs",
  "jobTitle": "VP of Operations",
  "status": "ACTIVE",
  "source": "Referral",
  "notes": "Quarterly renewal scheduled."
}
```
**Response:** `201 Created` with `Client` object.
**Errors:** `400 Bad Request` (validation), `409 Conflict` (`DUPLICATE_EMAIL`).

### `PATCH /api/clients/:id`

Updates an existing client and records a `CLIENT_UPDATED` activity event.

**Request Body:** Same shape as `POST /api/clients`.
**Response:** `200 OK` with updated `Client` object.
**Errors:** `400 Bad Request`, `404 Not Found`, `409 Conflict` (`DUPLICATE_EMAIL`).

### `DELETE /api/clients/:id`

Deletes a client (cascading tasks and notes) and records a `CLIENT_DELETED` activity event.

**Response:** `204 No Content`.

---

## 3. Client Notes

### `POST /api/clients/:id/notes`

Adds an interaction note to a client and records a `NOTE_ADDED` activity event.

**Request Body:**
```json
{
  "content": "Discussed Q2 renewal terms."
}
```
**Response:** `201 Created` with `Note` object.

### `DELETE /api/clients/:id/notes/:noteId`

Deletes a note and records a `NOTE_DELETED` activity event.

**Response:** `204 No Content`.

---

## 4. Tasks

### `GET /api/tasks`

Lists tasks with optional filtering and due-date sorting.

**Query Parameters:**
- `search` (string, optional): Matches `title`, `description`, or `client.fullName`.
- `status` (`ALL` | `TODO` | `IN_PROGRESS` | `COMPLETED`, optional)
- `priority` (`ALL` | `LOW` | `MEDIUM` | `HIGH`, optional)
- `clientId` (string, optional)
- `sortDir` (`asc` | `desc`, default: `asc` by `dueDate`)

**Response:** `200 OK` with `Task[]` (each task includes `clientName`).

### `POST /api/tasks`

Creates a task linked to `clientId` and records `TASK_CREATED` (or `TASK_COMPLETED`).

**Request Body:**
```json
{
  "title": "Send proposal",
  "description": "Include annual pricing.",
  "clientId": "cli_...",
  "priority": "HIGH",
  "status": "TODO",
  "dueDate": "2026-12-15"
}
```
**Response:** `201 Created` with `Task` object.

### `PATCH /api/tasks/:id`

Updates task fields and records `TASK_COMPLETED` (if newly completed) or `TASK_UPDATED`.

**Response:** `200 OK` with `Task` object.

### `PATCH /api/tasks/:id/status`

Updates only the task status (`{ "status": "TODO" | "IN_PROGRESS" | "COMPLETED" }`).

**Response:** `200 OK` with `Task` object.

### `PATCH /api/tasks/:id/priority`

Updates only the task priority (`{ "priority": "LOW" | "MEDIUM" | "HIGH" }`).

**Response:** `200 OK` with `Task` object.

### `DELETE /api/tasks/:id`

Deletes a task and records `TASK_DELETED`.

**Response:** `204 No Content`.

---

## 5. Activity

### `GET /api/activities`

Lists activity events ordered by `createdAt` descending.

**Query Parameters:**
- `search` (string, optional)
- `type` (`ALL` | `ActivityType`, optional)
- `clientId` (string, optional)

**Response:** `200 OK` with `Activity[]`.

---

## 6. Settings & User Profile

### `GET /api/settings/profile`

Returns the current user's profile and workspace preferences.

**Response:** `200 OK` with `UserProfile` object.

### `PATCH /api/settings/profile`

Updates user profile and preferences (`fullName`, `email`, `role`, `companyName`, `timezone`, `dateFormat`, `defaultPageSize`).

**Response:** `200 OK` with updated `UserProfile` object.
