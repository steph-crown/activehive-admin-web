import { useMemo, useState } from "react";

import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { QueryError } from "@/components/molecules/query-error";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField } from "@/lib/table-filters";
import { IconPlus } from "@tabler/icons-react";
import {
  useBadgesQuery,
  useCreateBadgeMutation,
  useDeleteBadgeMutation,
  useUpdateBadgeMutation,
  type BadgesListParams,
} from "../services";
import { BADGE_TYPES, type BadgePayload, type PlatformBadge } from "../types";
import { BadgesTable } from "./badges-table";
import { CreateBadgeDialog } from "./create-badge-dialog";

const TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All types" },
  ...BADGE_TYPES.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  })),
];

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
];

export function BadgesPage() {
  const { showSuccess, showError } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformBadge | null>(null);
  const [deleting, setDeleting] = useState<PlatformBadge | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const params = useMemo<BadgesListParams>(() => {
    const next: BadgesListParams = { page, limit };
    if (searchQuery) next.search = searchQuery;
    if (typeFilter !== "all") next.type = typeFilter;
    if (statusFilter !== "all") next.status = statusFilter;
    return next;
  }, [page, limit, searchQuery, typeFilter, statusFilter]);

  const { data, isLoading, error, refetch } = useBadgesQuery(params);
  const createMutation = useCreateBadgeMutation();
  const updateMutation = useUpdateBadgeMutation();
  const deleteMutation = useDeleteBadgeMutation();

  const rows = useMemo(
    () => (data?.data ?? []).filter((row) => rowMatchesDateField(row.createdAt, dateFilter)),
    [data, dateFilter],
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleSubmit = (payload: BadgePayload) => {
    const onError = (err: unknown) =>
      showError("Could not save badge", getApiErrorMessage(err, "Please try again."));
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, payload },
        {
          onSuccess: () => {
            setFormOpen(false);
            showSuccess("Badge updated", `${payload.name} was saved.`);
          },
          onError,
        },
      );
      return;
    }
    createMutation.mutate(payload, {
      onSuccess: () => {
        setFormOpen(false);
        showSuccess("Badge created", `${payload.name} was added to the catalog.`);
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
          status === "active" ? "Badge archived" : "Badge deleted",
          status === "active" ? `${name} was archived, not deleted.` : `${name} was removed.`,
        );
        setDeleting(null);
      },
      onError: (err) =>
        showError("Could not remove badge", getApiErrorMessage(err, "Please try again.")),
    });
  };

  const resetPage = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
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
                    <h1 className="text-3xl font-bold">Badges</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                      Define loyalty and achievement badges members can earn
                      across the platform.
                    </p>
                  </div>
                  <Button onClick={openCreate}>
                    <IconPlus className="mr-2 h-4 w-4" />
                    Create badge
                  </Button>
                </div>

                <CreateBadgeDialog
                  open={formOpen}
                  onOpenChange={setFormOpen}
                  badge={editing}
                  isSubmitting={createMutation.isPending || updateMutation.isPending}
                  onSubmit={handleSubmit}
                />
                <ConfirmDialog
                  open={deleting != null}
                  onOpenChange={(open) => {
                    if (!open && !deleteMutation.isPending) setDeleting(null);
                  }}
                  title={deleting?.status === "active" ? "Archive badge" : "Delete badge"}
                  description={
                    deleting?.status === "active"
                      ? "This badge is active, so it will be archived rather than deleted."
                      : "This permanently removes the badge."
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
                  searchPlaceholder="Search badges..."
                  dateValue={dateFilter}
                  onDateChange={setDateFilter}
                  extraFilters={
                    <>
                      <TableFilterSelect
                        value={typeFilter}
                        onValueChange={resetPage(setTypeFilter)}
                        placeholder="Type"
                        options={TYPE_FILTER_OPTIONS}
                        aria-label="Filter by badge type"
                      />
                      <TableFilterSelect
                        value={statusFilter}
                        onValueChange={resetPage(setStatusFilter)}
                        placeholder="Status"
                        options={STATUS_FILTER_OPTIONS}
                        aria-label="Filter by badge status"
                      />
                    </>
                  }
                />

                {isLoading ? (
                  <TableCardSkeleton rows={8} columns={7} />
                ) : error ? (
                  <QueryError
                    error={error}
                    title="Could not load badges"
                    onRetry={() => void refetch()}
                  />
                ) : (
                  <div className="mt-4">
                    <BadgesTable
                      data={rows}
                      onEdit={(badge) => {
                        setEditing(badge);
                        setFormOpen(true);
                      }}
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
