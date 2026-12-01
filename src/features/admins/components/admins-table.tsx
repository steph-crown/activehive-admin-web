 
import { type ColumnDef } from "@tanstack/react-table";
import {
  IconCircleCheckFilled,
  IconDotsVertical,
  IconLoader,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DataTable } from "@/components/data-table/data-table";
import { formatDate } from "@/lib/utils";
import type { Admin } from "../types";

type AdminsColumnCallbacks = {
  currentUserId?: string;
  onViewAdmin?: (admin: Admin) => void;
  onEditAdmin?: (admin: Admin) => void;
  onDeleteAdmin?: (admin: Admin) => void;
  onActivateAdmin?: (admin: Admin) => void;
  onDeactivateAdmin?: (admin: Admin) => void;
};

const PROTECTED_ADMIN_REASON =
  "Admin accounts are protected: you cannot delete or deactivate another admin.";

function ProtectedMenuItem({ label }: { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>
          <DropdownMenuItem disabled variant="destructive">
            {label}
          </DropdownMenuItem>
        </div>
      </TooltipTrigger>
      <TooltipContent side="left">{PROTECTED_ADMIN_REASON}</TooltipContent>
    </Tooltip>
  );
}

function makeAdminsColumns(
  callbacks: AdminsColumnCallbacks,
): ColumnDef<Admin>[] {
  const {
    currentUserId,
    onViewAdmin,
    onEditAdmin,
    onDeleteAdmin,
    onActivateAdmin,
    onDeactivateAdmin,
  } = callbacks;

  return [
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.email}</div>
      ),
    },
    {
      accessorKey: "firstName",
      header: "Name",
      cell: ({ row }) => {
        const admin = row.original;
        return (
          <div>
            {admin.firstName} {admin.lastName}
          </div>
        );
      },
    },
    {
      accessorKey: "phoneNumber",
      header: "Phone",
      cell: ({ row }) => (
        <div className="text-sm">
          {row.original.phoneNumber || (
            <span className="text-muted-foreground">N/A</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original.status === "active" ? (
            <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400" />
          ) : (
            <IconLoader />
          )}
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "isEmailVerified",
      header: "Email Verified",
      cell: ({ row }) => (
        <Badge variant={row.original.isEmailVerified ? "default" : "secondary"}>
          {row.original.isEmailVerified ? "Verified" : "Not Verified"}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ row }) => {
        return (
          <div className="text-sm">{formatDate(row.original.createdAt)}</div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const admin = row.original;
        const isActive = admin.status === "active";
        const isPending = admin.status === "pending";
        const isSelf = admin.id === currentUserId;
        // Other admins cannot be deleted or deactivated (API returns 403);
        // reactivating an inactive admin is still allowed.
        const hasStatusActions =
          !isSelf &&
          !isPending &&
          ((isActive && onDeactivateAdmin) || (!isActive && onActivateAdmin));
        const hasDelete = Boolean(onDeleteAdmin) && !isSelf;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                size="icon"
              >
                <IconDotsVertical />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {onViewAdmin && (
                <DropdownMenuItem onClick={() => onViewAdmin(admin)}>
                  View Details
                </DropdownMenuItem>
              )}
              {onEditAdmin && (
                <DropdownMenuItem onClick={() => onEditAdmin(admin)}>
                  Edit
                </DropdownMenuItem>
              )}
              {(hasStatusActions || hasDelete) && <DropdownMenuSeparator />}
              {hasStatusActions && isActive && onDeactivateAdmin && (
                <ProtectedMenuItem label="Deactivate" />
              )}
              {hasStatusActions && !isActive && onActivateAdmin && (
                <DropdownMenuItem onClick={() => onActivateAdmin(admin)}>
                  Activate
                </DropdownMenuItem>
              )}
              {hasDelete && <ProtectedMenuItem label="Delete" />}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}

type AdminsTableProps = {
  currentUserId?: string;
  data: Admin[];
  onViewAdmin?: (admin: Admin) => void;
  onEditAdmin?: (admin: Admin) => void;
  onDeleteAdmin?: (admin: Admin) => void;
  onActivateAdmin?: (admin: Admin) => void;
  onDeactivateAdmin?: (admin: Admin) => void;
  pageIndex?: number;
  pageCount?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
};

export function AdminsTable({
  data,
  currentUserId,
  onViewAdmin,
  onEditAdmin,
  onDeleteAdmin,
  onActivateAdmin,
  onDeactivateAdmin,
  pageIndex,
  pageCount,
  onPageChange,
}: AdminsTableProps) {
  return (
    <DataTable
      data={data}
      columns={makeAdminsColumns({
        currentUserId,
        onViewAdmin,
        onEditAdmin,
        onDeleteAdmin,
        onActivateAdmin,
        onDeactivateAdmin,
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
