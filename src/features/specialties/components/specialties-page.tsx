import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { IconDotsVertical, IconPlus } from "@tabler/icons-react";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { formatDate } from "@/lib/utils";
import { useDeleteSpecialtyMutation, useSpecialtiesQuery } from "../services";
import type { Specialty } from "../types";
import { SpecialtyFormDialog } from "./specialty-form-dialog";

const ACTIVE_OPTIONS = [
  { value: "all", label: "All specialties" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function SpecialtiesPage() {
  const { showSuccess, showError } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [formState, setFormState] = useState<{ specialty: Specialty | null } | null>(null);
  const [deleting, setDeleting] = useState<Specialty | null>(null);

  const { data, isLoading, error, refetch } = useSpecialtiesQuery();
  const { mutateAsync: deleteSpecialty, isPending: isDeleting } =
    useDeleteSpecialtyMutation();

  const rows = useMemo(
    () =>
      (data ?? []).filter((row) => {
        if (activeFilter === "active" && !row.isActive) return false;
        if (activeFilter === "inactive" && row.isActive) return false;
        if (!rowMatchesSearch(row, searchQuery, ["name", "description"])) return false;
        return rowMatchesDateField(row.createdAt, dateFilter);
      }),
    [data, activeFilter, searchQuery, dateFilter],
  );

  const columns = useMemo<ColumnDef<Specialty>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) =>
          row.original.description || (
            <span className="text-muted-foreground">N/A</span>
          ),
      },
      { accessorKey: "displayOrder", header: "Order" },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="outline">{row.original.isActive ? "Active" : "Inactive"}</Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) =>
          row.original.createdAt ? formatDate(row.original.createdAt) : "N/A",
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground flex size-8">
                <IconDotsVertical />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => setFormState({ specialty: row.original })}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDeleting(row.original)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [],
  );

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteSpecialty(deleting.id);
      showSuccess("Success", "Specialty deleted");
      setDeleting(null);
    } catch (err) {
      showError("Error", getApiErrorMessage(err, "Could not delete the specialty."));
    }
  };

  return (
    <ListPageShell
      title="Trainer Specialties"
      description="Catalogue of specialties trainers can choose from."
    >
      <SpecialtyFormDialog
        specialty={formState?.specialty ?? null}
        open={formState != null}
        onOpenChange={(open) => {
          if (!open) setFormState(null);
        }}
      />
      <ConfirmDialog
        open={deleting != null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete specialty"
        description="Existing trainers keep this specialty; it is only removed from the catalogue. Consider marking it inactive instead."
        confirmLabel="Delete"
        confirmVariant="destructive"
        isLoading={isDeleting}
        onConfirm={handleDelete}
      >
        <p className="font-medium">{deleting?.name}</p>
      </ConfirmDialog>
      {isLoading && !data ? (
        <TableCardSkeleton rows={8} columns={5} />
      ) : (
        <>
          <TableFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchPlaceholder="Search specialties..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <TableFilterSelect
                value={activeFilter}
                onValueChange={setActiveFilter}
                placeholder="Status"
                options={ACTIVE_OPTIONS}
                aria-label="Filter by active state"
              />
            }
            trailing={
              <Button onClick={() => setFormState({ specialty: null })}>
                <IconPlus /> New specialty
              </Button>
            }
          />
          {error && !data ? (
            <QueryError
              error={error}
              title="Could not load specialties"
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              data={rows}
              columns={columns}
              enableDrag={false}
              enableSelection={false}
              getRowId={(row) => row.id}
              emptyMessage="No specialties found."
            />
          )}
        </>
      )}
    </ListPageShell>
  );
}
