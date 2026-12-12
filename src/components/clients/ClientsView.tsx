"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ClientStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ClientFormModal } from "@/components/clients/ClientFormModal";
import { clientdeskService } from "@/lib/services/clientdeskService";
import { getErrorMessage } from "@/lib/services/errors";
import { formatDate } from "@/lib/utils/cn";
import { useUserProfile } from "@/components/layout/UserProfileContext";
import type {
  Client,
  ClientSortField,
  ClientStatus,
  PaginatedResult,
  SortDirection,
} from "@/types/crm";

export function ClientsView() {
  const { profile } = useUserProfile();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ClientStatus | "ALL">("ALL");
  const [sortBy, setSortBy] = React.useState<ClientSortField>("updatedAt");
  const [sortDir, setSortDir] = React.useState<SortDirection>("desc");
  const [page, setPage] = React.useState(1);

  const [result, setResult] = React.useState<PaginatedResult<Client> | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingClient, setEditingClient] = React.useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = React.useState<Client | null>(null);
  const [deleteLoading, setDeleteLoading] = React.useState(false);

  const pageSize = profile?.defaultPageSize ?? 10;

  const loadClients = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clientdeskService.listClients({
        search,
        status: statusFilter,
        sortBy,
        sortDir,
        page,
        pageSize,
      });
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load clients."));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortBy, sortDir, page, pageSize]);

  React.useEffect(() => {
    void loadClients();
  }, [loadClients]);

  const handleSort = (field: ClientSortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "updatedAt" || field === "createdAt" ? "desc" : "asc");
    }
    setPage(1);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingClient) return;
    setDeleteLoading(true);
    try {
      await clientdeskService.deleteClient(deletingClient.id);
      setDeletingClient(null);
      await loadClients();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete client."));
      setDeletingClient(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const renderSortIcon = (field: ClientSortField) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
    );
  };

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";
  const items = result?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Clients"
        description="Manage contacts, leads, and active customer accounts"
        action={
          <Button
            onClick={() => {
              setEditingClient(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Add client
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

      {/* Search & Filters */}
      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search clients"
              aria-label="Search clients"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="client-status-filter" className="text-xs font-medium text-slate-500">
              Status:
            </label>
            <select
              id="client-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as ClientStatus | "ALL");
                setPage(1);
              }}
              className="flex-1 sm:flex-initial rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="ALL">All statuses</option>
              <option value="LEAD">Lead</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Client Table / Empty State */}
      {loading && !result ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          Loading clients...
        </Card>
      ) : items.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={Search}
            title="No matching clients"
            description="No clients matched your current search or status filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPage(1);
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Users}
            title="No clients yet"
            description="Add your first client or lead to start tracking contacts, tasks, and activity."
            action={
              <Button
                onClick={() => {
                  setEditingClient(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add your first client
              </Button>
            }
          />
        )
      ) : (
        <Card className="overflow-hidden">
          {/* Mobile card list */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {items.map((client) => (
              <li key={client.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/clients/${client.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {client.fullName}
                    </Link>
                    <p className="truncate text-xs text-slate-500">{client.email}</p>
                  </div>
                  <ClientStatusBadge status={client.status} />
                </div>

                {(client.company || client.jobTitle) && (
                  <p className="text-xs text-slate-600">
                    {client.jobTitle ? `${client.jobTitle} · ` : ""}
                    {client.company}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs tabular-nums text-slate-400">
                    Updated {formatDate(client.updatedAt, profile?.dateFormat)}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/clients/${client.id}`}
                      aria-label={`View ${client.fullName}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClient(client);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${client.fullName}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingClient(client)}
                      aria-label={`Delete ${client.fullName}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("fullName")}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                    >
                      Client
                      {renderSortIcon("fullName")}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("company")}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                    >
                      Company
                      {renderSortIcon("company")}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("status")}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                    >
                      Status
                      {renderSortIcon("status")}
                    </button>
                  </th>
                  <th className="hidden md:table-cell px-4 py-3">Source</th>
                  <th className="hidden sm:table-cell px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort("updatedAt")}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                    >
                      Updated
                      {renderSortIcon("updatedAt")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((client) => (
                  <tr
                    key={client.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/clients/${client.id}`}
                        className="font-medium text-slate-900 hover:text-indigo-600 transition-colors"
                      >
                        {client.fullName}
                      </Link>
                      <div className="text-xs text-slate-500">{client.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800">{client.company || "—"}</div>
                      {client.jobTitle && (
                        <div className="text-xs text-slate-500">{client.jobTitle}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <ClientStatusBadge status={client.status} />
                    </td>
                    <td className="hidden md:table-cell px-4 py-3 text-slate-600">
                      {client.source || "—"}
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3 text-xs tabular-nums text-slate-500">
                      {formatDate(client.updatedAt, profile?.dateFormat)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/clients/${client.id}`}
                          aria-label={`View ${client.fullName}`}
                          title="View details"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingClient(client);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${client.fullName}`}
                          title="Edit client"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingClient(client)}
                          aria-label={`Delete ${client.fullName}`}
                          title="Delete client"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination footer */}
          {result && result.total > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs tabular-nums text-slate-500">
                Showing{" "}
                <span className="font-medium text-slate-700">
                  {(result.page - 1) * result.pageSize + 1}
                </span>
                –
                <span className="font-medium text-slate-700">
                  {Math.min(result.page * result.pageSize, result.total)}
                </span>{" "}
                of <span className="font-medium text-slate-700">{result.total}</span>{" "}
                clients
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={result.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Previous
                </Button>
                <span className="text-xs tabular-nums text-slate-600">
                  Page {result.page} of {result.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={result.page >= result.totalPages}
                  onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <ClientFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingClient(null);
        }}
        initialClient={editingClient}
        onSuccess={() => {
          void loadClients();
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingClient)}
        onClose={() => setDeletingClient(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="Delete client"
        description={
          deletingClient
            ? `Are you sure you want to delete ${deletingClient.fullName}? Associated tasks and notes will also be removed.`
            : ""
        }
      />
    </div>
  );
}
