import { useCallback, useMemo, useState } from "react";
import { IconPlus } from "@tabler/icons-react";

import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { useDeleteConfigMutation, useSystemConfigsQuery } from "../services";
import { CONFIG_CATEGORIES, configCategoryLabel, type SystemConfig } from "../types";
import { SystemConfigFormDialog } from "./system-config-form-dialog";
import { SystemConfigTable } from "./system-config-table";

const SEARCH_FIELDS = ["key", "value", "description"] as const;

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  ...CONFIG_CATEGORIES.map((value) => ({
    value,
    label: configCategoryLabel[value],
  })),
];

export function SystemConfigPage() {
  const { showSuccess, showError } = useToast();
  const { data, isLoading, error, refetch } = useSystemConfigsQuery();
  const deleteMutation = useDeleteConfigMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SystemConfig | null>(null);
  const [deleting, setDeleting] = useState<SystemConfig | null>(null);

  const rows = useMemo(
    () =>
      (data ?? []).filter((row) => {
        if (categoryFilter !== "all" && row.category !== categoryFilter) {
          return false;
        }
        if (!rowMatchesSearch(row, searchQuery, SEARCH_FIELDS)) return false;
        return rowMatchesDateField(row.updatedAt, dateFilter);
      }),
    [data, categoryFilter, searchQuery, dateFilter],
  );

  const existingKeys = useMemo(() => (data ?? []).map((c) => c.key), [data]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = useCallback((config: SystemConfig) => {
    setEditing(config);
    setFormOpen(true);
  }, []);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.key);
      showSuccess("Configuration deactivated", `${deleting.key} was deactivated.`);
      setDeleting(null);
    } catch (err) {
      showError(
        "Could not deactivate configuration",
        getApiErrorMessage(err, "Please try again."),
      );
    }
  };

  return (
    <ListPageShell
      title="System Configuration"
      description="Platform-wide settings such as cancellation penalties. Changes apply immediately."
      actions={
        <Button onClick={openCreate}>
          <IconPlus className="mr-2 h-4 w-4" />
          Add configuration
        </Button>
      }
    >
      <SystemConfigFormDialog
        config={editing}
        existingKeys={existingKeys}
        open={formOpen}
        onOpenChange={setFormOpen}
      />
      <ConfirmDialog
        open={deleting != null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleting(null);
        }}
        title="Deactivate configuration"
        description="The entry stops being used and disappears from this list. The platform falls back to its built-in default for this key."
        confirmLabel="Deactivate"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
      >
        <p className="font-mono text-sm font-medium">{deleting?.key}</p>
      </ConfirmDialog>

      <TableFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search configuration..."
        dateValue={dateFilter}
        onDateChange={setDateFilter}
        extraFilters={
          <TableFilterSelect
            value={categoryFilter}
            onValueChange={setCategoryFilter}
            placeholder="Category"
            options={CATEGORY_OPTIONS}
            aria-label="Filter by category"
          />
        }
      />
      {isLoading ? (
        <TableCardSkeleton rows={6} columns={5} />
      ) : error ? (
        <QueryError
          error={error}
          title="Could not load system configuration"
          onRetry={() => void refetch()}
        />
      ) : (
        <SystemConfigTable data={rows} onEdit={openEdit} onDelete={setDeleting} />
      )}
    </ListPageShell>
  );
}
