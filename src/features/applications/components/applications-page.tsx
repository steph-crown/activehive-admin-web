import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { formatDate } from "@/lib/utils";
import { APPROVAL_STATUS_LABELS, getApplicantName } from "../lib/display";
import {
  useApplicationByUserQuery,
  useApplicationsQuery,
  useApplicationStatisticsQuery,
} from "../services";
import type { Application, ApplicationsListParams, ApprovalStatus } from "../types";
import { ApplicationReviewDialog } from "./application-review-dialog";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(APPROVAL_STATUS_LABELS) as ApprovalStatus[]).map((value) => ({
    value,
    label: APPROVAL_STATUS_LABELS[value],
  })),
];

const SEARCH_FIELDS = [
  "registrationSession.gymName",
  "registrationSession.email",
  "registrationSession.firstName",
  "registrationSession.lastName",
] as const;

export function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const userIdParam = searchParams.get("userId");

  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const params = useMemo<ApplicationsListParams>(() => {
    const p: ApplicationsListParams = { page, limit };
    if (statusFilter !== "all") p.status = statusFilter as ApprovalStatus;
    return p;
  }, [page, limit, statusFilter]);

  const { data: response, isLoading, error, refetch } = useApplicationsQuery(params);
  const { data: stats } = useApplicationStatisticsQuery();
  const byUser = useApplicationByUserQuery(userIdParam);

  // Search and date have no API support; applied to the current page only.
  const rows = useMemo(
    () =>
      (response?.data ?? []).filter(
        (row) =>
          rowMatchesSearch(row, searchQuery, SEARCH_FIELDS) &&
          rowMatchesDateField(row.createdAt, dateFilter),
      ),
    [response, searchQuery, dateFilter],
  );

  const columns = useMemo<ColumnDef<Application>[]>(
    () => [
      {
        id: "applicant",
        header: "Applicant",
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{getApplicantName(row.original)}</div>
            <div className="text-muted-foreground text-xs">
              {row.original.registrationSession?.email ?? ""}
            </div>
          </div>
        ),
      },
      {
        id: "gym",
        header: "Gym",
        cell: ({ row }) => row.original.registrationSession?.gymName ?? "N/A",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="outline">{APPROVAL_STATUS_LABELS[row.original.status]}</Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Submitted",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <Button size="sm" variant="outline" onClick={() => setSelectedId(row.original.id)}>
            Review
          </Button>
        ),
      },
    ],
    [],
  );

  const closeUserDialog = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("userId");
    setSearchParams(next, { replace: true });
  };

  return (
    <ListPageShell
      title="Applications"
      description="Gym-owner registration applications. Review each step, then approve or reject the whole application."
    >
      <ApplicationReviewDialog
        application={null}
        applicationId={selectedId}
        open={selectedId != null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      />
      <ApplicationReviewDialog
        application={byUser.data}
        applicationId={null}
        open={userIdParam != null && selectedId == null && !byUser.error}
        onOpenChange={(open) => {
          if (!open) closeUserDialog();
        }}
      />
      {userIdParam && byUser.error ? (
        <QueryError
          error={byUser.error}
          title="Could not load that application"
          onRetry={() => void byUser.refetch()}
          className="mb-4"
        />
      ) : null}
      {stats ? (
        <p className="text-muted-foreground mb-4 text-sm">
          {stats.pending} pending · {stats.underReview} under review · {stats.approved} approved ·{" "}
          {stats.rejected} rejected ({stats.total} total)
        </p>
      ) : null}
      {isLoading && !response ? (
        <TableCardSkeleton rows={8} columns={5} />
      ) : (
        <>
          <TableFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchPlaceholder="Search this page..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <TableFilterSelect
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                placeholder="Status"
                options={STATUS_OPTIONS}
                aria-label="Filter by application status"
              />
            }
          />
          {error && !response ? (
            <QueryError
              error={error}
              title="Could not load applications"
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              data={rows}
              columns={columns}
              enableDrag={false}
              enableSelection={false}
              getRowId={(row) => row.id}
              pageIndex={page - 1}
              pageCount={response?.pagination.totalPages}
              onPageChange={(pageIndex, pageSize) => {
                setPage(pageIndex + 1);
                setLimit(pageSize);
              }}
              emptyMessage="No applications found."
            />
          )}
        </>
      )}
    </ListPageShell>
  );
}
