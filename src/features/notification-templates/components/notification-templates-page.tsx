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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import {
  useDeleteTemplateMutation,
  useNotificationTemplatesQuery,
} from "../services";
import { TEMPLATE_CATEGORIES, type NotificationTemplate } from "../types";
import { NotificationHistoryPanel } from "./notification-history-panel";
import { TemplateFormDialog } from "./template-form-dialog";
import { TemplatesTable } from "./templates-table";

const SEARCH_FIELDS = ["name", "subject", "description", "category"] as const;

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  ...TEMPLATE_CATEGORIES.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  })),
];

const TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "system", label: "System" },
  { value: "gym", label: "Gym" },
];

export function NotificationTemplatesPage() {
  const { showSuccess, showError } = useToast();
  const { data, isLoading, error, refetch } = useNotificationTemplatesQuery();
  const deleteMutation = useDeleteTemplateMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [deleting, setDeleting] = useState<NotificationTemplate | null>(null);

  const rows = useMemo(
    () =>
      (data ?? []).filter((row) => {
        if (categoryFilter !== "all" && row.category !== categoryFilter) return false;
        if (typeFilter !== "all" && row.type !== typeFilter) return false;
        if (!rowMatchesSearch(row, searchQuery, SEARCH_FIELDS)) return false;
        return rowMatchesDateField(row.createdAt, dateFilter);
      }),
    [data, categoryFilter, typeFilter, searchQuery, dateFilter],
  );

  const openEdit = useCallback((template: NotificationTemplate) => {
    setEditing(template);
    setFormOpen(true);
  }, []);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      showSuccess("Template deleted", `${deleting.name} was removed.`);
      setDeleting(null);
    } catch (err) {
      showError("Could not delete template", getApiErrorMessage(err, "Please try again."));
    }
  };

  return (
    <ListPageShell
      title="Notification Templates"
      description="System email and push templates available to gym owners, plus the history of notifications sent."
      actions={
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <IconPlus className="mr-2 h-4 w-4" />
          Create template
        </Button>
      }
    >
      <TemplateFormDialog template={editing} open={formOpen} onOpenChange={setFormOpen} />
      <ConfirmDialog
        open={deleting != null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleting(null);
        }}
        title="Delete template"
        description={
          deleting?.type === "gym"
            ? "This template belongs to a gym owner. Deleting it permanently removes it for them."
            : "This permanently removes the template. Gym owners can no longer pick it."
        }
        confirmLabel="Delete"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
      >
        <p className="font-medium">{deleting?.name}</p>
      </ConfirmDialog>

      <Tabs defaultValue="templates">
        <TabsList className="mb-4">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="templates">
          <TableFilterBar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search templates..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <>
                <TableFilterSelect
                  value={typeFilter}
                  onValueChange={setTypeFilter}
                  placeholder="Type"
                  options={TYPE_OPTIONS}
                  aria-label="Filter by type"
                />
                <TableFilterSelect
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                  placeholder="Category"
                  options={CATEGORY_OPTIONS}
                  aria-label="Filter by category"
                />
              </>
            }
          />
          {isLoading ? (
            <TableCardSkeleton rows={6} columns={6} />
          ) : error ? (
            <QueryError
              error={error}
              title="Could not load templates"
              onRetry={() => void refetch()}
            />
          ) : (
            <TemplatesTable data={rows} onEdit={openEdit} onDelete={setDeleting} />
          )}
        </TabsContent>
        <TabsContent value="history">
          <NotificationHistoryPanel />
        </TabsContent>
      </Tabs>
    </ListPageShell>
  );
}
