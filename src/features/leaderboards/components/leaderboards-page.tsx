import { useMemo, useState } from "react";
import { IconPlus } from "@tabler/icons-react";

import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField } from "@/lib/table-filters";
import {
  useCreateLeaderboardMutation,
  useDeleteLeaderboardMutation,
  useLeaderboardsQuery,
  useUpdateLeaderboardMutation,
  type LeaderboardsListParams,
} from "../services";
import {
  humanize,
  LEADERBOARD_METRICS,
  LEADERBOARD_PERIODS,
  LEADERBOARD_SCOPES,
  type LeaderboardPayload,
  type PlatformLeaderboard,
} from "../types";
import { LeaderboardRankingsDialog } from "./leaderboard-rankings-dialog";
import { LeaderboardFormDialog } from "./leaderboard-form-dialog";
import { LeaderboardsTable } from "./leaderboards-table";

const withAll = (label: string, values: readonly string[]) => [
  { value: "all", label },
  ...values.map((value) => ({ value, label: humanize(value) })),
];

const SCOPE_OPTIONS = withAll("All scopes", LEADERBOARD_SCOPES);
const METRIC_OPTIONS = withAll("All metrics", LEADERBOARD_METRICS);
const PERIOD_OPTIONS = withAll("All periods", LEADERBOARD_PERIODS);
const STATUS_OPTIONS = withAll("All statuses", ["active", "inactive", "archived"]);

export function LeaderboardsPage() {
  const { showSuccess, showError } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [scopeFilter, setScopeFilter] = useState("all");
  const [metricFilter, setMetricFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformLeaderboard | null>(null);
  const [deleting, setDeleting] = useState<PlatformLeaderboard | null>(null);
  const [viewing, setViewing] = useState<PlatformLeaderboard | null>(null);

  const params = useMemo<LeaderboardsListParams>(() => {
    const next: LeaderboardsListParams = { page, limit };
    if (searchQuery) next.search = searchQuery;
    if (scopeFilter !== "all") next.scope = scopeFilter;
    if (metricFilter !== "all") next.metric = metricFilter;
    if (periodFilter !== "all") next.period = periodFilter;
    if (statusFilter !== "all") next.status = statusFilter;
    return next;
  }, [page, limit, searchQuery, scopeFilter, metricFilter, periodFilter, statusFilter]);

  const { data, isLoading, error, refetch } = useLeaderboardsQuery(params);
  const createMutation = useCreateLeaderboardMutation();
  const updateMutation = useUpdateLeaderboardMutation();
  const deleteMutation = useDeleteLeaderboardMutation();

  const rows = useMemo(
    () => (data?.data ?? []).filter((row) => rowMatchesDateField(row.updatedAt, dateFilter)),
    [data, dateFilter],
  );

  const resetPage = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  const handleSubmit = (payload: LeaderboardPayload) => {
    const onError = (err: unknown) =>
      showError("Could not save leaderboard", getApiErrorMessage(err, "Please try again."));
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, payload },
        {
          onSuccess: () => {
            setFormOpen(false);
            showSuccess("Leaderboard updated", `${payload.name} was saved.`);
          },
          onError,
        },
      );
      return;
    }
    createMutation.mutate(payload, {
      onSuccess: () => {
        setFormOpen(false);
        showSuccess("Leaderboard created", `${payload.name} was saved.`);
      },
      onError,
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    const { id, name, status } = deleting;
    deleteMutation.mutate(id, {
      onSuccess: () => {
        showSuccess(
          status === "active" ? "Leaderboard archived" : "Leaderboard deleted",
          status === "active" ? `${name} was archived, not deleted.` : `${name} was removed.`,
        );
        setDeleting(null);
      },
      onError: (err) =>
        showError("Could not remove leaderboard", getApiErrorMessage(err, "Please try again.")),
    });
  };

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="space-y-4 px-4 lg:px-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold">Leaderboards</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                      Review competitive boards, scoring windows, and rollout
                      status across gyms and the platform.
                    </p>
                  </div>
                  <Button
                    onClick={() => {
                      setEditing(null);
                      setFormOpen(true);
                    }}
                  >
                    <IconPlus className="mr-2 h-4 w-4" />
                    Create leaderboard
                  </Button>
                </div>

                <LeaderboardFormDialog
                  open={formOpen}
                  onOpenChange={setFormOpen}
                  leaderboard={editing}
                  isSubmitting={createMutation.isPending || updateMutation.isPending}
                  onSubmit={handleSubmit}
                />
                <LeaderboardRankingsDialog
                  leaderboard={viewing}
                  onOpenChange={(open) => {
                    if (!open) setViewing(null);
                  }}
                />
                <ConfirmDialog
                  open={deleting != null}
                  onOpenChange={(open) => {
                    if (!open && !deleteMutation.isPending) setDeleting(null);
                  }}
                  title={deleting?.status === "active" ? "Archive leaderboard" : "Delete leaderboard"}
                  description={
                    deleting?.status === "active"
                      ? "This leaderboard is active, so it will be archived rather than deleted."
                      : "This permanently removes the leaderboard."
                  }
                  confirmLabel={deleting?.status === "active" ? "Archive" : "Delete"}
                  confirmVariant="destructive"
                  isLoading={deleteMutation.isPending}
                  onConfirm={handleDelete}
                >
                  <p className="font-medium">{deleting?.name}</p>
                </ConfirmDialog>

                <TableFilterBar
                  searchValue={searchInput}
                  onSearchChange={resetPage(setSearchInput)}
                  searchPlaceholder="Search leaderboards..."
                  dateValue={dateFilter}
                  onDateChange={setDateFilter}
                  extraFilters={
                    <>
                      <TableFilterSelect
                        value={scopeFilter}
                        onValueChange={resetPage(setScopeFilter)}
                        placeholder="Scope"
                        options={SCOPE_OPTIONS}
                        aria-label="Filter by leaderboard scope"
                      />
                      <TableFilterSelect
                        value={metricFilter}
                        onValueChange={resetPage(setMetricFilter)}
                        placeholder="Metric"
                        options={METRIC_OPTIONS}
                        aria-label="Filter by metric"
                      />
                      <TableFilterSelect
                        value={periodFilter}
                        onValueChange={resetPage(setPeriodFilter)}
                        placeholder="Period"
                        options={PERIOD_OPTIONS}
                        aria-label="Filter by period"
                      />
                      <TableFilterSelect
                        value={statusFilter}
                        onValueChange={resetPage(setStatusFilter)}
                        placeholder="Status"
                        options={STATUS_OPTIONS}
                        aria-label="Filter by status"
                      />
                    </>
                  }
                />

                {isLoading ? (
                  <TableCardSkeleton rows={8} columns={7} />
                ) : error ? (
                  <QueryError
                    error={error}
                    title="Could not load leaderboards"
                    onRetry={() => void refetch()}
                  />
                ) : (
                  <div className="mt-4">
                    <LeaderboardsTable
                      data={rows}
                      onEdit={(leaderboard) => {
                        setEditing(leaderboard);
                        setFormOpen(true);
                      }}
                      onViewRankings={setViewing}
                      onDelete={setDeleting}
                      pageIndex={page - 1}
                      pageCount={data?.pagination.totalPages}
                      onPageChange={(pageIndex, pageSize) => {
                        setPage(pageIndex + 1);
                        setLimit(pageSize);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
