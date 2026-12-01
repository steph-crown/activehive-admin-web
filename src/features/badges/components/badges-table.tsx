import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { IconDotsVertical } from "@tabler/icons-react";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PlatformBadge } from "../types";

type BadgesTableProps = {
  readonly data: PlatformBadge[];
  readonly onEdit?: (badge: PlatformBadge) => void;
  readonly onDelete?: (badge: PlatformBadge) => void;
  readonly pageIndex?: number;
  readonly pageCount?: number;
  readonly onPageChange?: (pageIndex: number, pageSize: number) => void;
};

export function BadgesTable({
  data,
  onEdit,
  onDelete,
  pageIndex,
  pageCount,
  onPageChange,
}: BadgesTableProps) {
  const columns = useMemo<ColumnDef<PlatformBadge>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-muted-foreground text-xs">{row.original.slug}</span>
          </div>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
          <span className="text-muted-foreground line-clamp-2 max-w-[280px] text-sm">
            {row.original.description ?? "—"}
          </span>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
          <Badge variant="outline" className="capitalize">
            {row.original.type}
          </Badge>
        ),
      },
      {
        id: "criteria",
        header: "Criteria",
        cell: ({ row }) => (
          <span className="text-sm capitalize">
            {row.original.criteria
              ? `${row.original.criteria.type} ≥ ${row.original.criteria.value}`
              : "—"}
          </span>
        ),
      },
      {
        accessorKey: "points",
        header: "Points",
        cell: ({ row }) => <span className="text-sm tabular-nums">{row.original.points}</span>,
      },
      {
        accessorKey: "awardCount",
        header: "Awarded",
        cell: ({ row }) => (
          <span className="text-sm tabular-nums">{row.original.awardCount}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "active" ? "default" : "secondary"}
            className="capitalize"
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {new Date(row.original.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) =>
          onEdit || onDelete ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                  aria-label="Open badge actions"
                >
                  <IconDotsVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(row.original)}>Edit</DropdownMenuItem>
                )}
                {onDelete && row.original.status !== "archived" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => onDelete(row.original)}
                    >
                      {row.original.status === "active" ? "Archive" : "Delete"}
                    </DropdownMenuItem>
                  </>
                )}
                {onDelete && row.original.status === "archived" && (
                  <DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original)}>
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null,
      },
    ],
    [onEdit, onDelete],
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No badges found."
      pageIndex={pageIndex}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />
  );
}
