import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { rowMatchesSearch } from "@/lib/table-filters";
import { useAdminActivitiesQuery } from "../services";
import {
  ACTIVITY_PRIORITIES,
  type ActivityItem,
  type ActivityParams,
  type ActivityPriority,
} from "../types";

const SEARCH_FIELDS = ["title", "description", "type"] as const;

const PRIORITY_OPTIONS = [
  { value: "all", label: "All priorities" },
  ...ACTIVITY_PRIORITIES.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  })),
];

const TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "user_login", label: "User login" },
  { value: "user_registered", label: "User registered" },
  { value: "gym_created", label: "Gym created" },
  { value: "gym_updated", label: "Gym updated" },
  { value: "gym_activated", label: "Gym activated" },
  { value: "gym_deactivated", label: "Gym deactivated" },
  { value: "subscription_created", label: "Subscription created" },
  { value: "subscription_renewed", label: "Subscription renewed" },
  { value: "subscription_cancelled", label: "Subscription cancelled" },
  { value: "subscription_expired", label: "Subscription expired" },
  { value: "payment_completed", label: "Payment completed" },
  { value: "payment_failed", label: "Payment failed" },
  { value: "payment_refunded", label: "Payment refunded" },
  { value: "admin_login", label: "Admin login" },
  { value: "admin_action", label: "Admin action" },
];

const priorityVariant = (
  priority: ActivityPriority,
): "default" | "secondary" | "destructive" | "outline" => {
  if (priority === "critical") return "destructive";
  if (priority === "high") return "default";
  if (priority === "normal") return "secondary";
  return "outline";
};

const columns: ColumnDef<ActivityItem>[] = [
  {
    accessorKey: "createdAt",
    header: "When",
    cell: ({ row }) => (
      <span className="text-sm whitespace-nowrap">
        {new Date(row.original.createdAt).toLocaleString()}
      </span>
    ),
  },
  {
    accessorKey: "title",
    header: "Activity",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{row.original.title}</span>
        <span className="text-muted-foreground line-clamp-2 max-w-[360px] text-xs">
          {row.original.description ?? ""}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => (
      <span className="text-sm capitalize">{row.original.type.replace(/_/g, " ")}</span>
    ),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => (
      <Badge variant={priorityVariant(row.original.priority)} className="capitalize">
        {row.original.priority}
      </Badge>
    ),
  },
];

export function ActivityFeedPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const params = useMemo<ActivityParams>(() => {
    const next: ActivityParams = { limit, offset: (page - 1) * limit };
    if (typeFilter !== "all") next.type = typeFilter;
    if (priorityFilter !== "all") next.priority = priorityFilter as ActivityPriority;
    if (dateFilter) {
      next.startDate = `${dateFilter}T00:00:00.000Z`;
      next.endDate = `${dateFilter}T23:59:59.999Z`;
    }
    return next;
  }, [page, limit, typeFilter, priorityFilter, dateFilter]);

  const { data, isLoading, error, refetch } = useAdminActivitiesQuery(params);

  const rows = useMemo(
    () =>
      (data?.activities ?? []).filter((row) =>
        rowMatchesSearch(row, searchQuery, SEARCH_FIELDS),
      ),
    [data, searchQuery],
  );

  const resetPage = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  return (
    <ListPageShell
      title="Activity Feed"
      description={
        data
          ? `${data.summary.todayActivities} today, ${data.summary.weeklyActivities} this week, ${data.summary.criticalActivities} critical overall.`
          : "Recent activity across the platform."
      }
    >
      <TableFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search this page..."
        dateValue={dateFilter}
        onDateChange={resetPage(setDateFilter)}
        extraFilters={
          <>
            <TableFilterSelect
              value={typeFilter}
              onValueChange={resetPage(setTypeFilter)}
              placeholder="Type"
              options={TYPE_OPTIONS}
              aria-label="Filter by activity type"
            />
            <TableFilterSelect
              value={priorityFilter}
              onValueChange={resetPage(setPriorityFilter)}
              placeholder="Priority"
              options={PRIORITY_OPTIONS}
              aria-label="Filter by priority"
            />
          </>
        }
      />
      {isLoading ? (
        <TableCardSkeleton rows={8} columns={4} />
      ) : error ? (
        <QueryError
          error={error}
          title="Could not load the activity feed"
          onRetry={() => void refetch()}
        />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No activity matches these filters."
          pageIndex={page - 1}
          pageCount={Math.max(1, Math.ceil((data?.total ?? 0) / limit))}
          onPageChange={(pageIndex, pageSize) => {
            setPage(pageIndex + 1);
            setLimit(pageSize);
          }}
        />
      )}
    </ListPageShell>
  );
}
