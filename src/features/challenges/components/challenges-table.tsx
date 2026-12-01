import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { IconDotsVertical } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  challengeDurationLabel,
  challengeStatusBadgeVariant,
  challengeTypeLabel,
  formatChallengeSchedule,
} from "../lib/challenge-display";
import { canEditChallenge } from "../lib/challenge-form-utils";
import type { ChallengeStatus, PlatformChallenge } from "../types";

type ChallengeRowActionsProps = {
  readonly challenge: PlatformChallenge;
  readonly onEdit: (challenge: PlatformChallenge) => void;
  readonly onDelete: (challenge: PlatformChallenge) => void;
  readonly onChangeStatus: (
    challenge: PlatformChallenge,
    status: ChallengeStatus,
  ) => void;
  readonly onViewParticipants?: (challenge: PlatformChallenge) => void;
};

const ROW_ACTION_CLASS =
  "focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-left text-sm outline-hidden select-none";

/** Status changes available from each status, independent of the schedule. */
function statusActionsFor(
  status: ChallengeStatus,
): Array<{ status: ChallengeStatus; label: string }> {
  switch (status) {
    case "draft":
      return [
        { status: "active", label: "Publish" },
        { status: "cancelled", label: "Cancel challenge" },
      ];
    case "active":
      return [
        { status: "completed", label: "Mark completed" },
        { status: "cancelled", label: "Cancel challenge" },
        { status: "archived", label: "Archive" },
      ];
    case "completed":
    case "cancelled":
      return [{ status: "archived", label: "Archive" }];
    default:
      return [];
  }
}

function ChallengeRowActions({
  challenge,
  onEdit,
  onDelete,
  onChangeStatus,
  onViewParticipants,
}: ChallengeRowActionsProps) {
  const [open, setOpen] = useState(false);
  const showEdit = canEditChallenge(challenge.startDate);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
          size="icon"
          aria-label="Open challenge actions"
        >
          <IconDotsVertical className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-48 p-1">
        <div className="flex flex-col gap-0.5">
          {onViewParticipants && (
            <button
              type="button"
              className={cn(ROW_ACTION_CLASS)}
              onClick={() => {
                onViewParticipants(challenge);
                setOpen(false);
              }}
            >
              Participants
            </button>
          )}
          {showEdit && (
            <button
              type="button"
              className={cn(
                "focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-left text-sm outline-hidden select-none",
              )}
              onClick={() => {
                onEdit(challenge);
                setOpen(false);
              }}
            >
              Edit
            </button>
          )}
          {statusActionsFor(challenge.status).map((action) => (
            <button
              key={action.status}
              type="button"
              className={cn(ROW_ACTION_CLASS)}
              onClick={() => {
                onChangeStatus(challenge, action.status);
                setOpen(false);
              }}
            >
              {action.label}
            </button>
          ))}
          <button
            type="button"
            className={cn(
              "focus:bg-accent relative flex w-full cursor-default items-center rounded-sm px-2 py-1.5 text-left text-sm outline-hidden select-none",
              "text-destructive focus:bg-destructive/10 dark:focus:bg-destructive/20 focus:text-destructive",
            )}
            onClick={() => {
              onDelete(challenge);
              setOpen(false);
            }}
          >
            Delete
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

type ChallengesColumnCallbacks = {
  readonly onEditChallenge: (challenge: PlatformChallenge) => void;
  readonly onDeleteChallenge: (challenge: PlatformChallenge) => void;
  readonly onChangeStatus: (
    challenge: PlatformChallenge,
    status: ChallengeStatus,
  ) => void;
  readonly onViewParticipants?: (challenge: PlatformChallenge) => void;
};

const makeChallengesColumns = (
  callbacks: ChallengesColumnCallbacks,
): ColumnDef<PlatformChallenge>[] => {
  const { onEditChallenge, onDeleteChallenge, onChangeStatus, onViewParticipants } =
    callbacks;

  return [
    {
      accessorKey: "name",
      header: "Challenge",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.name}</div>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <span className="text-muted-foreground line-clamp-2 max-w-[240px] text-sm">
          {row.original.description ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => (
        <Badge variant="outline">{challengeTypeLabel[row.original.type]}</Badge>
      ),
    },
    {
      id: "duration",
      header: "Duration",
      cell: ({ row }) => (
        <span className="text-sm">
          {challengeDurationLabel(row.original.durationDays)}
        </span>
      ),
    },
    {
      accessorKey: "rewardPoints",
      header: "Reward",
      cell: ({ row }) => (
        <span className="text-sm tabular-nums">
          {row.original.type === "streak"
            ? "—"
            : `${row.original.rewardPoints.toLocaleString()} pts`}
        </span>
      ),
    },
    {
      accessorKey: "participantCount",
      header: "Participants",
      cell: ({ row }) => (
        <span className="text-sm tabular-nums">
          {row.original.participantCount.toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const s: ChallengeStatus = row.original.status;
        return (
          <Badge variant={challengeStatusBadgeVariant(s)} className="capitalize">
            {s.replace("_", " ")}
          </Badge>
        );
      },
    },
    {
      id: "schedule",
      header: () => <span className="block min-w-[220px]">Schedule</span>,
      cell: ({ row }) => (
        <span className="text-muted-foreground block min-w-[220px] text-sm whitespace-nowrap">
          {formatChallengeSchedule(
            row.original.startDate,
            row.original.endDate,
          )}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <ChallengeRowActions
          challenge={row.original}
          onEdit={onEditChallenge}
          onDelete={onDeleteChallenge}
          onChangeStatus={onChangeStatus}
          onViewParticipants={onViewParticipants}
        />
      ),
    },
  ];
};

type ChallengesTableProps = {
  readonly data: PlatformChallenge[];
  readonly onEditChallenge: (challenge: PlatformChallenge) => void;
  readonly onDeleteChallenge: (challenge: PlatformChallenge) => void;
  readonly onChangeStatus: (
    challenge: PlatformChallenge,
    status: ChallengeStatus,
  ) => void;
  readonly onViewParticipants?: (challenge: PlatformChallenge) => void;
  readonly pageIndex?: number;
  readonly pageCount?: number;
  readonly onPageChange?: (pageIndex: number, pageSize: number) => void;
};

export function ChallengesTable({
  data,
  onEditChallenge,
  onDeleteChallenge,
  onChangeStatus,
  onViewParticipants,
  pageIndex,
  pageCount,
  onPageChange,
}: ChallengesTableProps) {
  return (
    <DataTable
      data={data}
      columns={makeChallengesColumns({
        onEditChallenge,
        onDeleteChallenge,
        onChangeStatus,
        onViewParticipants,
      })}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      pageIndex={pageIndex}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />
  );
}
