 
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
  /** Whether the signed-in admin is a super admin. */
  viewerIsSuperAdmin?: boolean;
  onToggleSuperAdmin?: (admin: Admin) => void;
  onViewAdmin?: (admin: Admin) => void;
  onEditAdmin?: (admin: Admin) => void;
  onDeleteAdmin?: (admin: Admin) => void;
  onActivateAdmin?: (admin: Admin) => void;
  onDeactivateAdmin?: (admin: Admin) => void;
};

const SUPER_ADMIN_ONLY_REASON =
  "Only a super admin can delete, deactivate or activate other admins.";
const TARGET_IS_SUPER_REASON =
  "Remove this admin's super admin status before deleting or deactivating them.";

/** A disabled menu item that explains why it is unavailable. */
function DisabledMenuItem({
  label,
  reason,
  destructive = false,
}: {
  label: string;
  reason: string;
  destructive?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>
          <DropdownMenuItem disabled variant={destructive ? "destructive" : "default"}>
            {label}
          </DropdownMenuItem>
        </div>
      </TooltipTrigger>
      <TooltipContent side="left">{reason}</TooltipContent>
    </Tooltip>
  );
}

function makeAdminsColumns(
  callbacks: AdminsColumnCallbacks,
): ColumnDef<Admin>[] {
  const {
    currentUserId,
    viewerIsSuperAdmin = false,
    onToggleSuperAdmin,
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
          <div className="flex items-center gap-2">
            <span>
              {admin.firstName} {admin.lastName}
            </span>
            {admin.isSuperAdmin ? <Badge variant="default">Super admin</Badge> : null}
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
        // The API only lets an active super admin delete, deactivate or
        // activate other admins, and never another super admin directly.
        const hasStatusActions =
          !isSelf &&
          !isPending &&
          ((isActive && onDeactivateAdmin) || (!isActive && onActivateAdmin));
        const hasDelete = Boolean(onDeleteAdmin) && !isSelf;
        const blockedReason = !viewerIsSuperAdmin
          ? SUPER_ADMIN_ONLY_REASON
          : admin.isSuperAdmin
            ? TARGET_IS_SUPER_REASON
            : null;
        const canToggleSuper =
          viewerIsSuperAdmin && Boolean(onToggleSuperAdmin) && admin.status === "active";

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
              {canToggleSuper && onToggleSuperAdmin && (
                <DropdownMenuItem onClick={() => onToggleSuperAdmin(admin)}>
                  {admin.isSuperAdmin ? "Remove super admin" : "Make super admin"}
                </DropdownMenuItem>
              )}
              {(hasStatusActions || hasDelete) && <DropdownMenuSeparator />}
              {hasStatusActions && isActive && onDeactivateAdmin &&
                (blockedReason ? (
                  <DisabledMenuItem label="Deactivate" reason={blockedReason} destructive />
                ) : (
                  <DropdownMenuItem variant="destructive" onClick={() => onDeactivateAdmin(admin)}>
                    Deactivate
                  </DropdownMenuItem>
                ))}
              {hasStatusActions && !isActive && onActivateAdmin &&
                (viewerIsSuperAdmin ? (
                  <DropdownMenuItem onClick={() => onActivateAdmin(admin)}>
                    Activate
                  </DropdownMenuItem>
                ) : (
                  <DisabledMenuItem label="Activate" reason={SUPER_ADMIN_ONLY_REASON} />
                ))}
              {hasDelete && onDeleteAdmin &&
                (blockedReason ? (
                  <DisabledMenuItem label="Delete" reason={blockedReason} destructive />
                ) : (
                  <DropdownMenuItem variant="destructive" onClick={() => onDeleteAdmin(admin)}>
                    Delete
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}

type AdminsTableProps = {
  currentUserId?: string;
  viewerIsSuperAdmin?: boolean;
  onToggleSuperAdmin?: (admin: Admin) => void;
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
  viewerIsSuperAdmin,
  onToggleSuperAdmin,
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
        viewerIsSuperAdmin,
        onToggleSuperAdmin,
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
