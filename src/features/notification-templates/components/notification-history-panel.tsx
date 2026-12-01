import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/data-table";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import {
  useNotificationHistoryQuery,
  useNotificationStatisticsQuery,
} from "../services";
import type { NotificationHistoryEntry } from "../types";

const SEARCH_FIELDS = ["subject", "message", "recipientType"] as const;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "sent", label: "Sent" },
  { value: "failed", label: "Failed" },
  { value: "pending", label: "Pending" },
  { value: "scheduled", label: "Scheduled" },
];

const columns: ColumnDef<NotificationHistoryEntry>[] = [
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ row }) => (
      <span className="line-clamp-2 max-w-[280px] font-medium">{row.original.subject}</span>
    ),
  },
  {
    accessorKey: "recipientType",
    header: "Recipients",
    cell: ({ row }) => (
      <span className="text-sm capitalize">
        {row.original.recipientType.replace(/_/g, " ")} ({row.original.totalRecipients})
      </span>
    ),
  },
  {
    accessorKey: "channel",
    header: "Channel",
    cell: ({ row }) => <span className="text-sm capitalize">{row.original.channel}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.status === "failed" ? "destructive" : "secondary"} className="capitalize">
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "delivery",
    header: "Delivered / failed",
    cell: ({ row }) => (
      <span className="text-sm tabular-nums">
        {row.original.successfulSends} / {row.original.failedSends}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {new Date(row.original.createdAt).toLocaleString()}
      </span>
    ),
  },
];

export function NotificationHistoryPanel() {
  const { data, isLoading, error, refetch } = useNotificationHistoryQuery();
  const { data: stats } = useNotificationStatisticsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const rows = useMemo(
    () =>
      (data ?? []).filter((row) => {
        if (statusFilter !== "all" && row.status !== statusFilter) return false;
        if (!rowMatchesSearch(row, searchQuery, SEARCH_FIELDS)) return false;
        return rowMatchesDateField(row.createdAt, dateFilter);
      }),
    [data, statusFilter, searchQuery, dateFilter],
  );

  return (
    <div className="space-y-4">
      {stats ? (
        <p className="text-muted-foreground text-sm">
          {stats.total} sent in total: {stats.sent} delivered, {stats.failed} failed,{" "}
          {stats.pending} pending, {stats.scheduled} scheduled. Showing the 100 most recent.
        </p>
      ) : null}
      <TableFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search history..."
        dateValue={dateFilter}
        onDateChange={setDateFilter}
        extraFilters={
          <TableFilterSelect
            value={statusFilter}
            onValueChange={setStatusFilter}
            placeholder="Status"
            options={STATUS_OPTIONS}
            aria-label="Filter by status"
          />
        }
      />
      {isLoading ? (
        <TableCardSkeleton rows={6} columns={6} />
      ) : error ? (
        <QueryError
          error={error}
          title="Could not load notification history"
          onRetry={() => void refetch()}
        />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No notifications have been sent."
        />
      )}
    </div>
  );
}
