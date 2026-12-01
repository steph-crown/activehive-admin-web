import { useMemo, useState } from "react";
import { QueryError } from "@/components/molecules/query-error";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAuthStore } from "@/store/auth.store";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useIsSuperAdmin } from "@/hooks/use-is-super-admin";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { rowMatchesDateField } from "@/lib/table-filters";
import { useAdminsQuery, useSetSuperAdminMutation } from "../services";
import type { AdminsListParams } from "../services/api";
import type { Admin } from "../types";
import { AdminsTable } from "./admins-table";
import { CreateAdminDialog } from "./create-admin-dialog";
import { EditAdminDialog } from "./edit-admin-dialog";
import { ConfirmAdminActionDialog } from "./confirm-admin-action-dialog";

type AdminActionType = "delete" | "activate" | "deactivate";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
];

export function AdminsPage() {
  const [viewAdmin, setViewAdmin] = useState<Admin | null>(null);
  const [editAdmin, setEditAdmin] = useState<Admin | null>(null);
  const [actionAdmin, setActionAdmin] = useState<{
    admin: Admin;
    type: AdminActionType;
  } | null>(null);
  const currentUserId = useAuthStore((state) => state.user?.id);
  const viewerIsSuperAdmin = useIsSuperAdmin();
  const { showSuccess, showError } = useToast();
  const superAdminMutation = useSetSuperAdminMutation();
  const [superAdminTarget, setSuperAdminTarget] = useState<Admin | null>(null);

  const confirmSuperAdmin = async () => {
    if (!superAdminTarget) return;
    const next = !superAdminTarget.isSuperAdmin;
    try {
      await superAdminMutation.mutateAsync({ id: superAdminTarget.id, isSuperAdmin: next });
      showSuccess(
        "Success",
        next ? "Super admin status granted." : "Super admin status removed.",
      );
      setSuperAdminTarget(null);
    } catch (error) {
      setSuperAdminTarget(null);
      showError("Error", getApiErrorMessage(error, "Could not change super admin status."));
    }
  };
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const apiParams = useMemo<AdminsListParams>(() => {
    const params: AdminsListParams = { page, limit };
    if (searchQuery) params.search = searchQuery;
    if (statusFilter !== "all") params.status = statusFilter;
    return params;
  }, [page, limit, searchQuery, statusFilter]);

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useAdminsQuery(apiParams);

  // dateFilter has no API support — applied client-side on current page.
  const filteredData = useMemo(() => {
    const admins = response?.data ?? [];
    return admins.filter((row) => {
      if (!rowMatchesDateField(row.createdAt, dateFilter)) return false;
      return true;
    });
  }, [response, dateFilter]);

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
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold">Admin Users</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                      Create, review, and manage system administrator accounts.
                    </p>
                  </div>
                  <CreateAdminDialog
                    viewAdmin={viewAdmin}
                    onViewClose={() => setViewAdmin(null)}
                  />
                </div>

                <EditAdminDialog
                  admin={editAdmin}
                  open={editAdmin != null}
                  onOpenChange={(open) => {
                    if (!open) setEditAdmin(null);
                  }}
                />
                <ConfirmDialog
                  open={superAdminTarget !== null}
                  onOpenChange={(open) => {
                    if (!open && !superAdminMutation.isPending) setSuperAdminTarget(null);
                  }}
                  title={
                    superAdminTarget?.isSuperAdmin
                      ? "Remove super admin status"
                      : "Make super admin"
                  }
                  description={
                    superAdminTarget?.isSuperAdmin
                      ? "This admin will no longer be able to delete, deactivate or re-credential other admins. The last active super admin cannot be removed."
                      : "A super admin can delete, deactivate and activate other admins and change their email or password."
                  }
                  confirmLabel="Confirm"
                  isLoading={superAdminMutation.isPending}
                  onConfirm={confirmSuperAdmin}
                >
                  <p className="font-medium">
                    {superAdminTarget?.firstName} {superAdminTarget?.lastName}
                  </p>
                  <p className="text-muted-foreground text-xs">{superAdminTarget?.email}</p>
                </ConfirmDialog>
                <ConfirmAdminActionDialog
                  admin={actionAdmin?.admin ?? null}
                  action={actionAdmin?.type ?? "delete"}
                  open={actionAdmin != null}
                  onOpenChange={(open) => {
                    if (!open) setActionAdmin(null);
                  }}
                />

                {isLoading && !response ? (
                  <TableCardSkeleton rows={8} columns={6} />
                ) : (
                  <>
                    <TableFilterBar
                      searchValue={searchInput}
                      onSearchChange={(value) => {
                        setSearchInput(value);
                        setPage(1);
                      }}
                      searchPlaceholder="Search admins..."
                      dateValue={dateFilter}
                      onDateChange={(value) => {
                        setDateFilter(value);
                        setPage(1);
                      }}
                      extraFilters={
                        <TableFilterSelect
                          value={statusFilter}
                          onValueChange={(value) => {
                            setStatusFilter(value);
                            setPage(1);
                          }}
                          placeholder="Status"
                          options={STATUS_OPTIONS}
                          aria-label="Filter by status"
                        />
                      }
                    />
                    {error && !response ? (
                      <QueryError
                        error={error}
                        title="Could not load admins"
                        onRetry={() => void refetch()}
                      />
                    ) : (
                    <AdminsTable
                      data={filteredData}
                      currentUserId={currentUserId}
                      viewerIsSuperAdmin={viewerIsSuperAdmin}
                      onToggleSuperAdmin={setSuperAdminTarget}
                      onViewAdmin={(admin) => setViewAdmin(admin)}
                      onEditAdmin={(admin) => setEditAdmin(admin)}
                      onDeleteAdmin={(admin) =>
                        setActionAdmin({ admin, type: "delete" })
                      }
                      onActivateAdmin={(admin) =>
                        setActionAdmin({ admin, type: "activate" })
                      }
                      onDeactivateAdmin={(admin) =>
                        setActionAdmin({ admin, type: "deactivate" })
                      }
                      pageIndex={page - 1}
                      pageCount={pageCount}
                      onPageChange={(pageIndex, pageSize) => {
                        setPage(pageIndex + 1);
                        setLimit(pageSize);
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
