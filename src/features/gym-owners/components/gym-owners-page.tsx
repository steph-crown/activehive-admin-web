import { useMemo, useState } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { QueryError } from "@/components/molecules/query-error";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useGymOwnersQuery } from "../services";
import type { GymOwnersListParams } from "../services/api";
import type { GymOwner } from "../types";
import { GymOwnersTable } from "./gym-owners-table";
import { ViewGymOwnerDialog } from "./view-gym-owner-dialog";
import { EditGymOwnerDialog } from "./edit-gym-owner-dialog";
import { ConfirmGymOwnerStatusDialog } from "./confirm-gym-owner-status-dialog";

type GymOwnerActionType = "activate" | "deactivate";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
];

export function GymOwnersPage() {
  const [viewOwner, setViewOwner] = useState<GymOwner | null>(null);
  const [editOwner, setEditOwner] = useState<GymOwner | null>(null);
  const [statusAction, setStatusAction] = useState<{
    owner: GymOwner;
    type: GymOwnerActionType;
  } | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const apiParams = useMemo<GymOwnersListParams>(() => {
    const params: GymOwnersListParams = { page, limit };
    if (searchQuery) params.search = searchQuery;
    if (statusFilter !== "all") params.status = statusFilter;
    if (dateFilter) {
      params.dateFrom = dateFilter;
      params.dateTo = dateFilter;
    }
    return params;
  }, [page, limit, searchQuery, statusFilter, dateFilter]);

  const { data, isLoading, error, refetch } = useGymOwnersQuery(apiParams);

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
                  <h1 className="text-3xl font-bold">Gym Owners</h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Monitor gym owner registrations and account status. Pending applications are reviewed from the owner's gym page.
                  </p>
                </div>

                <ViewGymOwnerDialog
                  owner={viewOwner}
                  open={viewOwner != null}
                  onOpenChange={(open) => !open && setViewOwner(null)}
                />
                <EditGymOwnerDialog
                  owner={editOwner}
                  open={editOwner != null}
                  onOpenChange={(open) => {
                    if (!open) setEditOwner(null);
                  }}
                />
                <ConfirmGymOwnerStatusDialog
                  owner={statusAction?.owner ?? null}
                  action={statusAction?.type ?? "deactivate"}
                  open={statusAction != null}
                  onOpenChange={(open) => {
                    if (!open) setStatusAction(null);
                  }}
                />

                {isLoading && !data ? (
                  <TableCardSkeleton rows={8} columns={6} />
                
                ) : (
                  <>
                    <TableFilterBar
                      searchValue={searchInput}
                      onSearchChange={(v) => {
                        setSearchInput(v);
                        setPage(1);
                      }}
                      searchPlaceholder="Search by name, email, phone or gym..."
                      dateValue={dateFilter}
                      onDateChange={(v) => {
                        setDateFilter(v);
                        setPage(1);
                      }}
                      extraFilters={
                        <TableFilterSelect
                          value={statusFilter}
                          onValueChange={(v) => {
                            setStatusFilter(v);
                            setPage(1);
                          }}
                          placeholder="Status"
                          options={STATUS_OPTIONS}
                          aria-label="Filter by status"
                        />
                      }
                    />
                    {error && !data ? (
                      <QueryError
                        error={error}
                        title="Could not load gym owners"
                        onRetry={() => void refetch()}
                      />
                    ) : (
                      <GymOwnersTable
                      data={data?.data ?? []}
                      pageIndex={page - 1}
                      pageCount={data?.pagination.totalPages}
                      onPageChange={(pageIndex, pageSize) => {
                        setPage(pageIndex + 1);
                        setLimit(pageSize);
                      }}
                      onViewOwner={(owner) => setViewOwner(owner)}
                      onEditOwner={(owner) => setEditOwner(owner)}
                      onActivateOwner={(owner) =>
                        setStatusAction({ owner, type: "activate" })
                      }
                      onDeactivateOwner={(owner) =>
                        setStatusAction({ owner, type: "deactivate" })
                      }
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
