import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { IconDotsVertical, IconPlus } from "@tabler/icons-react";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import { TableFilterSelect } from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatDate } from "@/lib/utils";
import {
  useDeletePlatformTermsMutation,
  usePlatformTermsQuery,
  usePublishPlatformTermsMutation,
} from "../services";
import type {
  PlatformTerms,
  PlatformTermsFilters,
  PlatformTermsStatus,
  PlatformTermsType,
} from "../types";
import {
  PlatformTermsFormDialog,
  TERMS_TYPE_LABELS,
} from "./platform-terms-form-dialog";

const TYPE_OPTIONS = [
  { value: "all", label: "All documents" },
  { value: "general", label: "Terms and conditions" },
  { value: "privacy", label: "Privacy policy" },
];
const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "active", label: "Live" },
  { value: "superseded", label: "Superseded" },
  { value: "archived", label: "Archived" },
];
const STATUS_LABELS: Record<PlatformTermsStatus, string> = {
  draft: "Draft",
  active: "Live",
  superseded: "Superseded",
  archived: "Archived",
};

export function PlatformTermsPage() {
  const { showSuccess, showError } = useToast();
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformTerms | null>(null);
  const [publishTarget, setPublishTarget] = useState<PlatformTerms | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlatformTerms | null>(null);

  const filters = useMemo<PlatformTermsFilters>(() => {
    const f: PlatformTermsFilters = {};
    if (typeFilter !== "all") f.type = typeFilter as PlatformTermsType;
    if (statusFilter !== "all") f.status = statusFilter as PlatformTermsStatus;
    return f;
  }, [typeFilter, statusFilter]);

  const { data, isLoading, error, refetch } = usePlatformTermsQuery(filters);
  const publishMutation = usePublishPlatformTermsMutation();
  const deleteMutation = useDeletePlatformTermsMutation();

  const openForm = (terms: PlatformTerms | null) => {
    setEditing(terms);
    setFormOpen(true);
  };

  const confirmPublish = async () => {
    if (!publishTarget) return;
    try {
      await publishMutation.mutateAsync(publishTarget.id);
      showSuccess("Published", `"${publishTarget.title}" is now live.`);
      setPublishTarget(null);
    } catch (err) {
      showError("Could not publish", getApiErrorMessage(err, "Please try again."));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const result = await deleteMutation.mutateAsync(deleteTarget.id);
      showSuccess("Done", result.message);
      setDeleteTarget(null);
    } catch (err) {
      showError("Could not remove", getApiErrorMessage(err, "Please try again."));
    }
  };

  const columns = useMemo<ColumnDef<PlatformTerms>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => <div className="font-medium">{row.original.title}</div>,
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => TERMS_TYPE_LABELS[row.original.type] ?? row.original.type,
      },
      { accessorKey: "version", header: "Version" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.status === "active" ? "default" : "outline"}>
            {STATUS_LABELS[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "effectiveDate",
        header: "Effective",
        cell: ({ row }) =>
          row.original.effectiveDate ? formatDate(row.original.effectiveDate) : "—",
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => formatDate(row.original.updatedAt),
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const t = row.original;
          const isDraft = t.status === "draft";
          const canRemove = t.status !== "archived";
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground size-8">
                  <IconDotsVertical />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => openForm(t)}>
                  {isDraft ? "Edit draft" : "View"}
                </DropdownMenuItem>
                {isDraft ? (
                  <DropdownMenuItem onSelect={() => setPublishTarget(t)}>Publish</DropdownMenuItem>
                ) : null}
                {canRemove ? (
                  <DropdownMenuItem
                    className="text-destructive"
                    onSelect={() => setDeleteTarget(t)}
                  >
                    {isDraft ? "Delete draft" : "Archive"}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [],
  );

  return (
    <ListPageShell
      title="Terms and Privacy"
      description="Platform-wide terms and conditions and privacy policy. One document of each type is live at a time."
      actions={
        <Button onClick={() => openForm(null)}>
          <IconPlus /> New draft
        </Button>
      }
    >
      <PlatformTermsFormDialog open={formOpen} onOpenChange={setFormOpen} terms={editing} />
      <ConfirmDialog
        open={publishTarget !== null}
        onOpenChange={(open) => {
          if (!open && !publishMutation.isPending) setPublishTarget(null);
        }}
        title="Publish this document"
        description="It becomes the live document for its type and replaces the one currently live."
        confirmLabel="Publish"
        isLoading={publishMutation.isPending}
        onConfirm={confirmPublish}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleteTarget(null);
        }}
        title={deleteTarget?.status === "draft" ? "Delete draft" : "Archive document"}
        description={
          deleteTarget?.status === "draft"
            ? "The draft is deleted permanently."
            : "Anything that was ever live is archived, not deleted, so the history is kept."
        }
        confirmLabel={deleteTarget?.status === "draft" ? "Delete" : "Archive"}
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <TableFilterSelect
          value={typeFilter}
          onValueChange={setTypeFilter}
          placeholder="Document"
          options={TYPE_OPTIONS}
          aria-label="Filter by document type"
        />
        <TableFilterSelect
          value={statusFilter}
          onValueChange={setStatusFilter}
          placeholder="Status"
          options={STATUS_OPTIONS}
          aria-label="Filter by status"
        />
      </div>
      {isLoading ? (
        <TableCardSkeleton rows={5} columns={6} />
      ) : error ? (
        <QueryError error={error} title="Could not load documents" onRetry={() => void refetch()} />
      ) : (
        <DataTable
          data={data ?? []}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No documents found."
        />
      )}
    </ListPageShell>
  );
}
