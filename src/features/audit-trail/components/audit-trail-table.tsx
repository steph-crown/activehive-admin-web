import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AuditAction, AuditLog } from "../types";

const actionVariant: Record<AuditAction, "default" | "secondary" | "destructive"> = {
  CREATE: "default",
  UPDATE: "secondary",
  DELETE: "destructive",
};

type AuditTrailTableProps = {
  readonly data: AuditLog[];
  readonly onView: (log: AuditLog) => void;
  readonly pageIndex: number;
  readonly pageCount: number;
  readonly onPageChange: (pageIndex: number, pageSize: number) => void;
};

export function AuditTrailTable({
  data,
  onView,
  pageIndex,
  pageCount,
  onPageChange,
}: AuditTrailTableProps) {
  const columns = useMemo<ColumnDef<AuditLog>[]>(
    () => [
      {
        accessorKey: "createdAt",
        header: "When",
        cell: ({ row }) => (
          <span className="text-sm whitespace-nowrap">
            {new Date(row.original.createdAt).toLocaleString()}
          </span>
        ),
      },
      {
        accessorKey: "action",
        header: "Action",
        cell: ({ row }) => (
          <Badge variant={actionVariant[row.original.action] ?? "secondary"}>
            {row.original.action}
          </Badge>
        ),
      },
      {
        accessorKey: "entityType",
        header: "Entity",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.entityType}</span>
            <span className="text-muted-foreground font-mono text-xs">
              {row.original.entityId.slice(0, 8)}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "userEmail",
        header: "Actor",
        cell: ({ row }) => (
          <span className="text-sm">{row.original.userEmail ?? "System"}</span>
        ),
      },
      {
        accessorKey: "ipAddress",
        header: "IP",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {row.original.ipAddress ?? "—"}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <Button variant="ghost" size="sm" onClick={() => onView(row.original)}>
            Details
          </Button>
        ),
      },
    ],
    [onView],
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No audit entries match these filters."
      pageIndex={pageIndex}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />
  );
}
