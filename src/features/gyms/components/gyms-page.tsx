import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { QueryError } from "@/components/molecules/query-error";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { gymOwnersQueryKeys } from "@/features/gym-owners/services/queries";
import { dashboardQueryKeys } from "@/features/dashboard/services/queries";
import { useAdminSubscriptionPlansQuery } from "@/features/subscriptions/services/queries";
import { rowMatchesDateField } from "@/lib/table-filters";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { SectionCardsSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { gymsQueryKeys, useGymsQuery } from "../services";
import type { GymsListParams } from "../services/api";
import type { Gym } from "../types";
import {
  toGymListRow,
  type GymListRow,
} from "../lib/gym-list-display";
import { GymsTable } from "./gyms-table";
import { ConfirmGymStatusDialog } from "./confirm-gym-status-dialog";
import { GymApplicationFinalizeDialog } from "./gym-application-finalize-dialog";
import { GymsSummaryCards } from "./gyms-summary-cards";

type GymActionType = "activate" | "deactivate";

const APPROVAL_OPTIONS = [
  { value: "all", label: "All approvals" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "under_review", label: "Under review" },
  { value: "rejected", label: "Rejected" },
];

const ACTIVE_OPTIONS = [
  { value: "all", label: "All gyms" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function GymsPage() {
  const queryClient = useQueryClient();
  const [statusAction, setStatusAction] = useState<{
    gym: Gym;
    type: GymActionType;
  } | null>(null);
  const [finalizeApp, setFinalizeApp] = useState<{
    gym: GymListRow;
    mode: "approve" | "reject";
  } | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sorting, setSorting] = useState<SortingState>([]);

  const apiParams = useMemo<GymsListParams>(() => {
    const params: GymsListParams = { page, limit };
    if (searchQuery) params.search = searchQuery;
    if (approvalFilter !== "all") {
      params.approvalStatus = approvalFilter;
    }
    if (activeFilter === "active") params.isActive = true;
    if (activeFilter === "inactive") params.isActive = false;
    if (planFilter !== "all") {
      params.subscriptionPlan = planFilter;
    }
    const activeSort = sorting[0];
    if (activeSort) {
      params.sort = activeSort.id;
      params.order = activeSort.desc ? "DESC" : "ASC";
    }
    return params;
  }, [
    page,
    limit,
    searchQuery,
    approvalFilter,
    activeFilter,
    planFilter,
    sorting,
  ]);

  const {
    data: response,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useGymsQuery(apiParams);

  const { data: gymOwnerPlans } = useAdminSubscriptionPlansQuery("gym_owner");
  const planOptions = useMemo(
    () => [
      { value: "all", label: "All plans" },
      ...Array.from(
        new Set((gymOwnerPlans ?? []).map((p) => p.name.trim()).filter(Boolean)),
      ).map((name) => ({ value: name.toLowerCase(), label: name })),
    ],
    [gymOwnerPlans],
  );

  // The API has no date filter for gyms, so this filters the rows on the current page.
  const listRows = useMemo(
    () =>
      (response?.data ?? [])
        .filter((g) => rowMatchesDateField(g.createdAt, dateFilter))
        .map(toGymListRow),
    [response, dateFilter],
  );

  // Totals come from unfiltered, single-row queries so they cover every gym, not one page.
  const totalGymsQuery = useGymsQuery({ page: 1, limit: 1 });
  const activeGymsQuery = useGymsQuery({ page: 1, limit: 1, isActive: true });
  const pendingGymsQuery = useGymsQuery({
    page: 1,
    limit: 1,
    approvalStatus: "pending",
  });

  const summary = useMemo(
    () => ({
      totalGyms: totalGymsQuery.data?.pagination.total,
      activeGyms: activeGymsQuery.data?.pagination.total,
      pendingApproval: pendingGymsQuery.data?.pagination.total,
      totalMembers: listRows.reduce(
        (sum, g) => sum + (g.displayMemberTotal ?? 0),
        0,
      ),
    }),
    [totalGymsQuery.data, activeGymsQuery.data, pendingGymsQuery.data, listRows],
  );

  const pageCount = response?.pagination.totalPages;

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="mb-4">
                  <h1 className="text-3xl font-bold">Gyms</h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Browse registered gyms, approvals, and roster metrics in one
                    place.
                  </p>
                </div>

                <ConfirmGymStatusDialog
                  gym={statusAction?.gym ?? null}
                  action={statusAction?.type ?? "deactivate"}
                  open={statusAction != null}
                  onOpenChange={(open) => {
                    if (!open) setStatusAction(null);
                  }}
                />

                <GymApplicationFinalizeDialog
                  gymId={finalizeApp?.gym.id ?? null}
                  gymName={finalizeApp?.gym.name ?? ""}
                  mode={finalizeApp?.mode ?? null}
                  open={finalizeApp != null}
                  onOpenChange={(open) => {
                    if (!open) setFinalizeApp(null);
                  }}
                  onFinalized={() => {
                    void queryClient.invalidateQueries({
                      queryKey: gymsQueryKeys.all,
                    });
                    void queryClient.invalidateQueries({
                      queryKey: gymOwnersQueryKeys.all,
                    });
                    void queryClient.invalidateQueries({
                      queryKey: dashboardQueryKeys.all,
                    });
                  }}
                />

                {isLoading && !response ? (
                  <>
                    <SectionCardsSkeleton />
                    <TableCardSkeleton rows={8} columns={8} />
                  </>
                ) : (
                  <>
                    <GymsSummaryCards
                      totalGyms={summary.totalGyms}
                      activeGyms={summary.activeGyms}
                      pendingApproval={summary.pendingApproval}
                      totalMembers={summary.totalMembers}
                    />
                    <TableFilterBar
                      searchValue={searchInput}
                      onSearchChange={(v) => {
                        setSearchInput(v);
                        setPage(1);
                      }}
                      searchPlaceholder="Search gyms..."
                      dateValue={dateFilter}
                      onDateChange={(value) => {
                        setDateFilter(value);
                        setPage(1);
                      }}
                      extraFilters={
                        <>
                          <TableFilterSelect
                            value={approvalFilter}
                            onValueChange={(v) => {
                              setApprovalFilter(v);
                              setPage(1);
                            }}
                            placeholder="Approval"
                            options={APPROVAL_OPTIONS}
                            aria-label="Filter by approval status"
                          />
                          <TableFilterSelect
                            value={activeFilter}
                            onValueChange={(v) => {
                              setActiveFilter(v);
                              setPage(1);
                            }}
                            placeholder="Gym status"
                            options={ACTIVE_OPTIONS}
                            aria-label="Filter by active state"
                          />
                          <TableFilterSelect
                            value={planFilter}
                            onValueChange={(value) => {
                              setPlanFilter(value);
                              setPage(1);
                            }}
                            placeholder="Plans"
                            options={planOptions}
                            aria-label="Filter by subscription plan"
                          />
                        </>
                      }
                    />
                    {error && !response ? (
                      <QueryError
                        error={error}
                        title="Could not load gyms"
                        onRetry={() => void refetch()}
                      />
                    ) : (
                      <GymsTable
                        data={listRows}
                        isLoading={isFetching && !response}
                        onActivateGym={(gym: GymListRow) =>
                          setStatusAction({ gym, type: "activate" })
                        }
                        onDeactivateGym={(gym: GymListRow) =>
                          setStatusAction({ gym, type: "deactivate" })
                        }
                        onApproveApplication={(gym: GymListRow) =>
                          setFinalizeApp({ gym, mode: "approve" })
                        }
                        onRejectApplication={(gym: GymListRow) =>
                          setFinalizeApp({ gym, mode: "reject" })
                        }
                        pageIndex={page - 1}
                        pageCount={pageCount}
                        onPageChange={(pageIndex, pageSize) => {
                          setPage(pageIndex + 1);
                          setLimit(pageSize);
                        }}
                        sorting={sorting}
                        onSortingChange={(nextSorting) => {
                          setSorting(nextSorting);
                          setPage(1);
                        }}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
