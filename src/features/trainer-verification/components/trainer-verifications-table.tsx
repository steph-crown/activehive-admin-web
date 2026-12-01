import type { ColumnDef } from "@tanstack/react-table";
import { IconDotsVertical } from "@tabler/icons-react";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/utils";
import { getTrainerName, VERIFICATION_STATUS_LABELS } from "../lib/display";
import type { TrainerVerification } from "../types";

type Callbacks = {
  onView: (v: TrainerVerification) => void;
  onApprove: (v: TrainerVerification) => void;
  onReject: (v: TrainerVerification) => void;
};

function makeColumns({
  onView,
  onApprove,
  onReject,
}: Callbacks): ColumnDef<TrainerVerification>[] {
  return [
    {
      id: "trainer",
      header: "Trainer",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{getTrainerName(row.original)}</div>
          <div className="text-muted-foreground text-xs">
            {row.original.trainer?.email ?? ""}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "governmentIdType",
      header: "ID type",
      cell: ({ row }) => row.original.governmentIdType ?? "N/A",
    },
    {
      id: "documents",
      header: "Documents",
      cell: ({ row }) =>
        `${row.original.qualificationDocuments?.length ?? 0} qualification(s)`,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline">
          {VERIFICATION_STATUS_LABELS[row.original.status]}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Submitted",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const v = row.original;
        const reviewable = v.status === "pending" || v.status === "under_review";
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground flex size-8"
              >
                <IconDotsVertical />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onView(v)}>
                View documents
              </DropdownMenuItem>
              {reviewable ? (
                <>
                  <DropdownMenuItem onClick={() => onApprove(v)}>
                    Approve
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onReject(v)}>
                    Reject
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}

export function TrainerVerificationsTable({
  data,
  onView,
  onApprove,
  onReject,
}: Readonly<{ data: TrainerVerification[] } & Callbacks>) {
  return (
    <DataTable
      data={data}
      columns={makeColumns({ onView, onApprove, onReject })}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No trainer verifications found."
    />
  );
}
