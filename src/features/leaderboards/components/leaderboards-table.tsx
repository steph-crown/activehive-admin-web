import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { IconDotsVertical } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { humanize, type LeaderboardStatus, type PlatformLeaderboard } from "../types";

function statusVariant(status: LeaderboardStatus): "default" | "secondary" | "outline" {
  if (status === "active") return "default";
  if (status === "inactive") return "secondary";
  return "outline";
}

type LeaderboardsTableProps = {
  readonly data: PlatformLeaderboard[];
  readonly onViewRankings?: (leaderboard: PlatformLeaderboard) => void;
  readonly onEdit?: (leaderboard: PlatformLeaderboard) => void;
  readonly onDelete?: (leaderboard: PlatformLeaderboard) => void;
  readonly pageIndex?: number;
  readonly pageCount?: number;
  readonly onPageChange?: (pageIndex: number, pageSize: number) => void;
};

export function LeaderboardsTable({
  data,
  onViewRankings,
  onEdit,
  onDelete,
  pageIndex,
  pageCount,
  onPageChange,
}: LeaderboardsTableProps) {
  const columns = useMemo<ColumnDef<PlatformLeaderboard>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-muted-foreground line-clamp-1 max-w-[320px] text-xs">
              {row.original.description ?? row.original.slug}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "scope",
        header: "Scope",
        cell: ({ row }) => <Badge variant="outline">{humanize(row.original.scope)}</Badge>,
      },
      {
        id: "city",
        header: "City",
        cell: ({ row }) => (
          <span className="text-sm">{row.original.city?.trim() || "—"}</span>
        ),
      },
      {
        accessorKey: "metric",
        header: "Metric",
        cell: ({ row }) => <span className="text-sm">{humanize(row.original.metric)}</span>,
      },
      {
        accessorKey: "period",
        header: "Period",
        cell: ({ row }) => <span className="text-sm">{humanize(row.original.period)}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={statusVariant(row.original.status)} className="capitalize">
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "participantCount",
        header: "Participants",
        cell: ({ row }) => (
          <span className="text-sm tabular-nums">
            {(row.original.participantCount ?? 0).toLocaleString()}
          </span>
        ),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {new Date(row.original.updatedAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) =>
          onEdit || onDelete || onViewRankings ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                  aria-label="Open leaderboard actions"
                >
                  <IconDotsVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {onViewRankings && (
                  <DropdownMenuItem onClick={() => onViewRankings(row.original)}>
                    View rankings
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(row.original)}>Edit</DropdownMenuItem>
                )}
                {onDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original)}>
                      {row.original.status === "active" ? "Archive" : "Delete"}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null,
      },
    ],
    [onViewRankings, onEdit, onDelete],
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No leaderboards found."
      pageIndex={pageIndex}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />
  );
}
