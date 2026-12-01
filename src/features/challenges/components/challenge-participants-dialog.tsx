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
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import {
  useChallengeParticipantsQuery,
  useUpdateParticipantStatusMutation,
} from "../services";
import type {
  ChallengeParticipant,
  ParticipantStatus,
  PlatformChallenge,
} from "../types";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "joined", label: "Joined" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "withdrawn", label: "Withdrawn" },
  { value: "disqualified", label: "Disqualified" },
];

const SEARCH_FIELDS = ["member.firstName", "member.lastName", "member.email"] as const;

type ChallengeParticipantsDialogProps = {
  readonly challenge: PlatformChallenge | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

type Moderation = { participant: ChallengeParticipant; status: ParticipantStatus };

export function ChallengeParticipantsDialog({
  challenge,
  open,
  onOpenChange,
}: ChallengeParticipantsDialogProps) {
  const { showSuccess, showError } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [moderation, setModeration] = useState<Moderation | null>(null);
  const [reason, setReason] = useState("");

  const { data, isLoading, error, refetch } = useChallengeParticipantsQuery(
    open ? challenge?.id : undefined,
    { page, limit, ...(statusFilter !== "all" ? { status: statusFilter } : {}) },
  );
  const mutation = useUpdateParticipantStatusMutation();

  const rows = useMemo(
    () =>
      (data?.data ?? []).filter(
        (row) =>
          rowMatchesSearch(row, searchQuery, SEARCH_FIELDS) &&
          rowMatchesDateField(row.joinedAt, dateFilter),
      ),
    [data, searchQuery, dateFilter],
  );

  const columns = useMemo<ColumnDef<ChallengeParticipant>[]>(
    () => [
      {
        id: "member",
        header: "Member",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">
              {row.original.member
                ? `${row.original.member.firstName} ${row.original.member.lastName}`
                : "Unknown member"}
            </span>
            <span className="text-muted-foreground text-xs">
              {row.original.member?.email ?? ""}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "disqualified" ? "destructive" : "secondary"}
            className="capitalize"
          >
            {row.original.status.replace("_", " ")}
          </Badge>
        ),
      },
      {
        accessorKey: "joinedAt",
        header: "Joined",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {new Date(row.original.joinedAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const { status } = row.original;
          if (status === "disqualified") {
            return (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setModeration({ participant: row.original, status: "in_progress" })}
              >
                Reinstate
              </Button>
            );
          }
          if (status === "completed" || status === "withdrawn") return null;
          return (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setModeration({ participant: row.original, status: "disqualified" })}
            >
              Disqualify
            </Button>
          );
        },
      },
    ],
    [],
  );

  const closeModeration = () => {
    setModeration(null);
    setReason("");
  };

  const handleConfirm = async () => {
    if (!challenge || !moderation) return;
    try {
      await mutation.mutateAsync({
        challengeId: challenge.id,
        participantId: moderation.participant.id,
        status: moderation.status,
        reason: reason.trim() || undefined,
      });
      showSuccess(
        moderation.status === "disqualified" ? "Participant disqualified" : "Participant reinstated",
        "The participant status was updated.",
      );
      closeModeration();
    } catch (err) {
      showError("Could not update participant", getApiErrorMessage(err, "Please try again."));
    }
  };

  const disqualifying = moderation?.status === "disqualified";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Participants</DialogTitle>
            <DialogDescription>{challenge?.name}</DialogDescription>
          </DialogHeader>
          <TableFilterBar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search this page..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <TableFilterSelect
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setPage(1);
                }}
                placeholder="Status"
                options={STATUS_OPTIONS}
                aria-label="Filter by participant status"
              />
            }
          />
          {isLoading ? (
            <TableCardSkeleton rows={5} columns={4} />
          ) : error ? (
            <QueryError
              error={error}
              title="Could not load participants"
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              data={rows}
              columns={columns}
              enableDrag={false}
              enableSelection={false}
              getRowId={(row) => row.id}
              emptyMessage="No participants found."
              pageIndex={page - 1}
              pageCount={data?.pagination.totalPages ?? 1}
              onPageChange={(pageIndex, pageSize) => {
                setPage(pageIndex + 1);
                setLimit(pageSize);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={moderation != null}
        onOpenChange={(next) => {
          if (!next && !mutation.isPending) closeModeration();
        }}
        title={disqualifying ? "Disqualify participant" : "Reinstate participant"}
        description={
          disqualifying
            ? "The member is removed from the challenge standings."
            : "The member returns to the challenge as in progress."
        }
        confirmLabel={disqualifying ? "Disqualify" : "Reinstate"}
        confirmVariant={disqualifying ? "destructive" : "default"}
        isLoading={mutation.isPending}
        onConfirm={handleConfirm}
      >
        <p className="font-medium">
          {moderation?.participant.member
            ? `${moderation.participant.member.firstName} ${moderation.participant.member.lastName}`
            : "Participant"}
        </p>
        <Textarea
          className="mt-3"
          placeholder="Reason (optional, kept on the record)"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </ConfirmDialog>
    </>
  );
}
