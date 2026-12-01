import { useMemo, useState } from "react";

import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { QueryError } from "@/components/molecules/query-error";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { IconPlus } from "@tabler/icons-react";
import { useDebouncedValue } from "../lib/use-debounced-value";
import { challengeStatusLabel } from "../lib/challenge-form-schema";
import type {
  ChallengeStatus,
  CreateChallengePayload,
  PlatformChallenge,
  UpdateChallengePayload,
} from "../types";
import {
  useChallengesQuery,
  useCreateChallengeMutation,
  useDeleteChallengeMutation,
  useUpdateChallengeStatusMutation,
  useUpdateChallengeMutation,
} from "../services";
import type { ChallengesListParams } from "../services/api";
import { ChallengeParticipantsDialog } from "./challenge-participants-dialog";
import { ChallengesTable } from "./challenges-table";
import { ConfirmDeleteChallengeDialog } from "./confirm-delete-challenge-dialog";
import { CreateChallengeDialog } from "./create-challenge-dialog";
import { EditChallengeDialog } from "./edit-challenge-dialog";

const TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "streak", label: "Streak" },
  { value: "fitness", label: "Fitness" },
  { value: "weight_loss", label: "Weight loss" },
  { value: "attendance", label: "Attendance" },
  { value: "steps", label: "Steps" },
  { value: "custom", label: "Custom" },
];

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "archived", label: "Archived" },
];


export function ChallengesPage() {
  const { showSuccess, showError } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [editChallenge, setEditChallenge] = useState<PlatformChallenge | null>(
    null,
  );
  const [deleteChallenge, setDeleteChallenge] =
    useState<PlatformChallenge | null>(null);
  const [statusChange, setStatusChange] = useState<{
    challenge: PlatformChallenge;
    status: ChallengeStatus;
  } | null>(null);
  const [participantsChallenge, setParticipantsChallenge] =
    useState<PlatformChallenge | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const apiParams = useMemo<ChallengesListParams>(() => {
    const params: ChallengesListParams = { page, limit };
    if (searchQuery) params.search = searchQuery;
    if (typeFilter !== "all") params.type = typeFilter;
    if (statusFilter !== "all") params.status = statusFilter;
    if (dateFilter) {
      // The API compares against createdAt, so send the whole day.
      params.dateFrom = `${dateFilter}T00:00:00.000Z`;
      params.dateTo = `${dateFilter}T23:59:59.999Z`;
    }
    return params;
  }, [page, limit, searchQuery, typeFilter, statusFilter, dateFilter]);

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useChallengesQuery(apiParams);
  const createMutation = useCreateChallengeMutation();
  const updateMutation = useUpdateChallengeMutation();
  const deleteMutation = useDeleteChallengeMutation();
  const statusMutation = useUpdateChallengeStatusMutation();

  const challenges = response?.data ?? [];
  const pageCount = response?.pagination.totalPages;

  const handleCreate = (payload: CreateChallengePayload) => {
    createMutation.mutate(payload, {
      onSuccess: (created) => {
        setCreateOpen(false);
        showSuccess("Challenge created", `${created.name} was saved.`);
      },
      onError: (err) => {
        showError(
          "Could not create challenge",
          getApiErrorMessage(err, "Please try again."),
        );
      },
    });
  };

  const handleEditSave = (payload: UpdateChallengePayload) => {
    updateMutation.mutate(payload, {
      onSuccess: (updated) => {
        setEditChallenge(null);
        showSuccess("Challenge updated", `${updated.name} was saved.`);
      },
      onError: (err) => {
        showError(
          "Could not update challenge",
          getApiErrorMessage(err, "Please try again."),
        );
      },
    });
  };

  const handleDeleteConfirm = () => {
    if (!deleteChallenge) return;
    const { id, name } = deleteChallenge;
    deleteMutation.mutate(id, {
      onSuccess: (result) => {
        // The API decides: a live challenge or one with participants is archived.
        const archived = /archived/i.test(result.message);
        showSuccess(
          archived ? "Challenge archived" : "Challenge deleted",
          archived ? `${name} was archived, not deleted.` : `${name} was removed.`,
        );
        setDeleteChallenge(null);
      },
      onError: (err) => {
        showError(
          "Could not delete challenge",
          getApiErrorMessage(err, "Please try again."),
        );
      },
    });
  };

  const handleStatusConfirm = () => {
    if (!statusChange) return;
    const { challenge, status } = statusChange;
    statusMutation.mutate(
      { id: challenge.id, status },
      {
        onSuccess: () => {
          setStatusChange(null);
          showSuccess(
            "Status updated",
            `${challenge.name} is now ${challengeStatusLabel[status].toLowerCase()}.`,
          );
        },
        onError: (err) => {
          showError(
            "Could not update status",
            getApiErrorMessage(err, "Please try again."),
          );
        },
      },
    );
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
                    <h1 className="text-3xl font-bold">Challenges</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                      View and manage platform challenges across gyms.
                    </p>
                  </div>
                  <Button onClick={() => setCreateOpen(true)}>
                    <IconPlus className="mr-2 h-4 w-4" />
                    Create challenge
                  </Button>
                </div>

                <CreateChallengeDialog
                  open={createOpen}
                  onOpenChange={setCreateOpen}
                  isSubmitting={createMutation.isPending}
                  onCreate={handleCreate}
                />
                <EditChallengeDialog
                  challenge={editChallenge}
                  open={editChallenge != null}
                  onOpenChange={(open) => {
                    if (!open) setEditChallenge(null);
                  }}
                  isSubmitting={updateMutation.isPending}
                  onSave={handleEditSave}
                />
                <ConfirmDeleteChallengeDialog
                  challenge={deleteChallenge}
                  open={deleteChallenge != null}
                  onOpenChange={(open) => {
                    if (!open) setDeleteChallenge(null);
                  }}
                  isLoading={deleteMutation.isPending}
                  onConfirm={handleDeleteConfirm}
                />
                <ChallengeParticipantsDialog
                  challenge={participantsChallenge}
                  open={participantsChallenge != null}
                  onOpenChange={(open) => {
                    if (!open) setParticipantsChallenge(null);
                  }}
                />
                <ConfirmDialog
                  open={statusChange != null}
                  onOpenChange={(open) => {
                    if (!open && !statusMutation.isPending) setStatusChange(null);
                  }}
                  title="Change challenge status"
                  description={
                    statusChange
                      ? statusChange.status === "completed"
                        ? `Complete "${statusChange.challenge.name}"? This closes it out: winners are counted and rewards are paid. It cannot be undone.`
                        : `Set "${statusChange.challenge.name}" to ${challengeStatusLabel[statusChange.status].toLowerCase()}?`
                      : undefined
                  }
                  confirmLabel="Confirm"
                  confirmVariant={
                    statusChange?.status === "cancelled" ? "destructive" : "default"
                  }
                  isLoading={statusMutation.isPending}
                  onConfirm={handleStatusConfirm}
                />

                <TableFilterBar
                  searchValue={searchInput}
                  onSearchChange={(value) => {
                    setSearchInput(value);
                    setPage(1);
                  }}
                  searchPlaceholder="Search challenges..."
                  dateValue={dateFilter}
                  onDateChange={(value) => {
                    setDateFilter(value);
                    setPage(1);
                  }}
                  extraFilters={
                    <>
                      <TableFilterSelect
                        value={typeFilter}
                        onValueChange={(value) => {
                          setTypeFilter(value);
                          setPage(1);
                        }}
                        placeholder="Type"
                        options={TYPE_FILTER_OPTIONS}
                        aria-label="Filter by challenge type"
                      />
                      <TableFilterSelect
                        value={statusFilter}
                        onValueChange={(value) => {
                          setStatusFilter(value);
                          setPage(1);
                        }}
                        placeholder="Status"
                        options={STATUS_FILTER_OPTIONS}
                        aria-label="Filter by challenge status"
                      />
                    </>
                  }
                />

                {isLoading ? (
                  <TableCardSkeleton rows={8} columns={8} />
                ) : error ? (
                  <QueryError
                    error={error}
                    title="Could not load challenges"
                    onRetry={() => void refetch()}
                  />
                ) : (
                  <div className="mt-4">
                    <ChallengesTable
                      data={challenges}
                      onEditChallenge={(c) => setEditChallenge(c)}
                      onDeleteChallenge={(c) => setDeleteChallenge(c)}
                      onViewParticipants={(c) => setParticipantsChallenge(c)}
                      onChangeStatus={(challenge, status) =>
                        setStatusChange({ challenge, status })
                      }
                      pageIndex={page - 1}
                      pageCount={pageCount}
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
