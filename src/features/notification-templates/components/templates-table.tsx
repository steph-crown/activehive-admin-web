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
import type { NotificationTemplate } from "../types";

type TemplatesTableProps = {
  readonly data: NotificationTemplate[];
  readonly onEdit: (template: NotificationTemplate) => void;
  readonly onDelete: (template: NotificationTemplate) => void;
};

export function TemplatesTable({ data, onEdit, onDelete }: TemplatesTableProps) {
  const columns = useMemo<ColumnDef<NotificationTemplate>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-muted-foreground line-clamp-1 max-w-[260px] text-xs">
              {row.original.subject}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
          <Badge variant={row.original.type === "system" ? "default" : "outline"} className="capitalize">
            {row.original.type}
          </Badge>
        ),
      },
      {
        accessorKey: "channel",
        header: "Channel",
        cell: ({ row }) => <span className="text-sm capitalize">{row.original.channel}</span>,
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => <span className="text-sm capitalize">{row.original.category}</span>,
      },
      {
        accessorKey: "usageCount",
        header: "Used",
        cell: ({ row }) => <span className="text-sm tabular-nums">{row.original.usageCount}</span>,
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "default" : "secondary"}>
            {row.original.isActive ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                aria-label="Open template actions"
              >
                <IconDotsVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => onEdit(row.original)}>Edit</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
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
      emptyMessage="No notification templates found."
    />
  );
}
