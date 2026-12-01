import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { IconPlus } from "@tabler/icons-react";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import { TableFilterBar } from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { usePermissionTemplatesQuery, useRoleTemplatesQuery } from "../services";
import type { PermissionTemplate, RoleTemplate } from "../types";
import {
  CreatePermissionTemplateDialog,
  CreateRoleTemplateDialog,
} from "./create-template-dialogs";

const roleColumns: ColumnDef<RoleTemplate>[] = [
  {
    accessorKey: "name",
    header: "Role",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{row.original.name}</span>
        <span className="text-muted-foreground font-mono text-xs">{row.original.code}</span>
      </div>
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">{row.original.description ?? "—"}</span>
    ),
  },
  {
    id: "permissions",
    header: "Permissions",
    cell: ({ row }) => (
      <div className="flex max-w-[360px] flex-wrap gap-1">
        {(row.original.permissions ?? []).map((p) => (
          <Badge key={p.id} variant="outline" className="font-normal">
            {p.name}
          </Badge>
        ))}
        {(row.original.permissions ?? []).length === 0 ? (
          <span className="text-muted-foreground text-sm">None</span>
        ) : null}
      </div>
    ),
  },
];

const permissionColumns: ColumnDef<PermissionTemplate>[] = [
  {
    accessorKey: "name",
    header: "Permission",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "code",
    header: "Code",
    cell: ({ row }) => <span className="font-mono text-xs">{row.original.code}</span>,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">{row.original.description ?? "—"}</span>
    ),
  },
];

export function RoleTemplatesPage() {
  const roles = useRoleTemplatesQuery();
  const permissions = usePermissionTemplatesQuery();
  const [tab, setTab] = useState("roles");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);

  const roleRows = useMemo(
    () =>
      (roles.data ?? []).filter(
        (r) =>
          rowMatchesSearch(r, searchQuery, ["name", "code", "description", "permissions.name"]) &&
          rowMatchesDateField(r.createdAt, dateFilter),
      ),
    [roles.data, searchQuery, dateFilter],
  );
  const permissionRows = useMemo(
    () =>
      (permissions.data ?? []).filter(
        (p) =>
          rowMatchesSearch(p, searchQuery, ["name", "code", "description"]) &&
          rowMatchesDateField(p.createdAt, dateFilter),
      ),
    [permissions.data, searchQuery, dateFilter],
  );

  const active = tab === "roles" ? roles : permissions;

  return (
    <ListPageShell
      title="Role Templates"
      description="System role and permission templates that gym owners can copy for their staff."
      actions={
        tab === "roles" ? (
          <Button onClick={() => setRoleDialogOpen(true)}>
            <IconPlus className="mr-2 h-4 w-4" />
            Create role template
          </Button>
        ) : (
          <Button onClick={() => setPermissionDialogOpen(true)}>
            <IconPlus className="mr-2 h-4 w-4" />
            Create permission template
          </Button>
        )
      }
    >
      <CreateRoleTemplateDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        permissions={permissions.data ?? []}
      />
      <CreatePermissionTemplateDialog
        open={permissionDialogOpen}
        onOpenChange={setPermissionDialogOpen}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>
        <TableFilterBar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search templates..."
          dateValue={dateFilter}
          onDateChange={setDateFilter}
        />
        {active.isLoading ? (
          <TableCardSkeleton rows={5} columns={3} />
        ) : active.error ? (
          <QueryError
            error={active.error}
            title="Could not load templates"
            onRetry={() => void active.refetch()}
          />
        ) : (
          <>
            <TabsContent value="roles">
              <DataTable
                data={roleRows}
                columns={roleColumns}
                enableDrag={false}
                enableSelection={false}
                getRowId={(row) => row.id}
                emptyMessage="No role templates yet."
              />
            </TabsContent>
            <TabsContent value="permissions">
              <DataTable
                data={permissionRows}
                columns={permissionColumns}
                enableDrag={false}
                enableSelection={false}
                getRowId={(row) => row.id}
                emptyMessage="No permission templates yet."
              />
            </TabsContent>
          </>
        )}
      </Tabs>
    </ListPageShell>
  );
}
