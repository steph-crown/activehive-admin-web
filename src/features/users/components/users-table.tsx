/* eslint-disable react-refresh/only-export-components */
import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import {
  IconCircleCheckFilled,
  IconDotsVertical,
  IconLoader,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable } from "@/components/data-table/data-table";
import { formatDate } from "@/lib/utils";
import type { User } from "../types";
import { roleDisplayMap } from "../types/role";

export type UsersTableActions = {
  onViewUser?: (user: User) => void;
  onEditUser?: (user: User) => void;
  onDeleteUser?: (user: User) => void;
  onChangeRole?: (user: User) => void;
};

export function makeUsersColumns({
  onViewUser,
  onEditUser,
  onDeleteUser,
  onChangeRole,
}: UsersTableActions): ColumnDef<User>[] {
  return [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <div className="font-medium">{row.original.email}</div>,
  },
  {
    accessorKey: "firstName",
    header: "Name",
    cell: ({ row }) => {
      const user = row.original;
      return (
        <div>
          {user.firstName} {user.lastName}
        </div>
      );
    },
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => {
      const role = row.original.role as keyof typeof roleDisplayMap;
      const displayName = roleDisplayMap[role] || role;
      return (
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {displayName}
        </Badge>
      );
    },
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
    accessorKey: "ownedGyms",
    header: "Gyms",
    cell: ({ row }) => {
      const gyms = row.original.ownedGyms;
      if (!gyms) {
        return <span className="text-muted-foreground text-sm">—</span>;
      }
      return (
        <div className="text-sm">
          {gyms.length > 0 ? (
            <span>
              {gyms.length} gym{gyms.length !== 1 ? "s" : ""}
            </span>
          ) : (
            <span className="text-muted-foreground">No gyms</span>
          )}
        </div>
      );
    },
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
    cell: ({ row }) => (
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
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuItem onClick={() => onViewUser?.(row.original)}>
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onEditUser?.(row.original)}>
            Edit
          </DropdownMenuItem>
          {onChangeRole && row.original.role !== "admin" && (
            <DropdownMenuItem onClick={() => onChangeRole(row.original)}>
              Change role
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onDeleteUser?.(row.original)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
}

type UsersTableProps = UsersTableActions & {
  data: User[];
};

export function UsersTable({
  data,
  onViewUser,
  onEditUser,
  onDeleteUser,
  onChangeRole,
}: UsersTableProps) {
  const columns = useMemo(
    () => makeUsersColumns({ onViewUser, onEditUser, onDeleteUser, onChangeRole }),
    [onViewUser, onEditUser, onDeleteUser, onChangeRole],
  );
  return (
    <DataTable
      data={data}
      columns={columns}
      enableDrag={false}
      enableSelection={true}
      getRowId={(row) => row.id}
    />
  );
}
