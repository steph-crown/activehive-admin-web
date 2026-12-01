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
import { formatAmount } from "@/features/settlements/lib/display";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { formatDate } from "@/lib/utils";
import { useReconciliationsQuery, useRunReconciliationMutation } from "../services";
import type {
  Reconciliation,
  ReconciliationStatus,
  ReconciliationsListParams,
} from "../types";
import { CreateReconciliationDialog } from "./create-reconciliation-dialog";
import { IntegrityCheckDialog } from "./integrity-check-dialog";

const STATUS_LABELS: Record<ReconciliationStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  matched: "Matched",
  discrepancy: "Discrepancy",
  resolved: "Resolved",
  failed: "Failed",
};

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_LABELS) as ReconciliationStatus[]).map((value) => ({
    value,
    label: STATUS_LABELS[value],
  })),
];

export function ReconciliationsPage() {
  const { showSuccess, showError } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [creating, setCreating] = useState(false);
  const [integrityOpen, setIntegrityOpen] = useState(false);
  const [running, setRunning] = useState<Reconciliation | null>(null);

  const params = useMemo<ReconciliationsListParams>(() => {
    const p: ReconciliationsListParams = { page, limit };
    if (statusFilter !== "all") p.status = statusFilter as ReconciliationStatus;
    return p;
  }, [page, limit, statusFilter]);

  const { data: response, isLoading, error, refetch } = useReconciliationsQuery(params);
  const { mutateAsync: runReconciliation, isPending: isRunning } =
    useRunReconciliationMutation();

  const rows = useMemo(
    () =>
      (response?.data ?? []).filter(
        (row) =>
          rowMatchesSearch(row, searchQuery, ["reconciliationReference"]) &&
          rowMatchesDateField(row.createdAt, dateFilter),
      ),
    [response, searchQuery, dateFilter],
  );

  const handleRun = async () => {
    if (!running) return;
    try {
      const result = await runReconciliation(running.id);
      if (result.status === "failed") {
        showError("Reconciliation failed", `${result.reconciliationReference} could not be completed.`);
      } else {
        showSuccess("Reconciliation finished", `${result.reconciliationReference} is ${result.status}.`);
      }
      setRunning(null);
    } catch (err) {
      showError("Error", getApiErrorMessage(err, "Could not run the reconciliation."));
    }
  };

  const columns = useMemo<ColumnDef<Reconciliation>[]>(
    () => [
      {
        accessorKey: "reconciliationReference",
        header: "Reference",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.reconciliationReference}</span>
        ),
      },
      {
        id: "period",
        header: "Period",
        cell: ({ row }) =>
          `${formatDate(row.original.periodStart)} - ${formatDate(row.original.periodEnd)}`,
      },
      {
        id: "scope",
        header: "Scope",
        cell: ({ row }) => (row.original.locationId ? "Location" : "Platform-wide"),
      },
      {
        id: "matched",
        header: "Matched",
        cell: ({ row }) =>
          `${row.original.matchedTransactions ?? 0} / ${row.original.totalSystemTransactions ?? 0}`,
      },
      {
        id: "discrepancy",
        header: "Discrepancy",
        cell: ({ row }) => formatAmount(row.original.discrepancyAmount ?? 0),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="outline">{STATUS_LABELS[row.original.status]}</Badge>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) =>
          row.original.status === "pending" ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground flex size-8">
                  <IconDotsVertical />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={() => setRunning(row.original)}>Run</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null,
      },
    ],
    [],
  );

  return (
    <ListPageShell
      title="Reconciliations"
      description="Compare platform records with the payment gateway and check ledger integrity."
      actions={
        <Button variant="outline" onClick={() => setIntegrityOpen(true)}>
          Integrity check
        </Button>
      }
    >
      <CreateReconciliationDialog open={creating} onOpenChange={setCreating} />
      <IntegrityCheckDialog open={integrityOpen} onOpenChange={setIntegrityOpen} />
      <ConfirmDialog
        open={running != null}
        onOpenChange={(open) => {
          if (!open) setRunning(null);
        }}
        title="Run reconciliation"
        description="Fetches gateway transactions for the period and compares them with our payments. The result and any discrepancies are saved on this record."
        confirmLabel="Run"
        isLoading={isRunning}
        onConfirm={handleRun}
      >
        <p className="font-mono text-xs">{running?.reconciliationReference}</p>
        {running ? (
          <p className="text-muted-foreground mt-1 text-xs">
            {formatDate(running.periodStart)} - {formatDate(running.periodEnd)}
          </p>
        ) : null}
      </ConfirmDialog>
      {isLoading && !response ? (
        <TableCardSkeleton rows={8} columns={6} />
      ) : (
        <>
          <TableFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchPlaceholder="Search this page..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <TableFilterSelect
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                placeholder="Status"
                options={STATUS_OPTIONS}
                aria-label="Filter by reconciliation status"
              />
            }
            trailing={
              <Button onClick={() => setCreating(true)}>
                <IconPlus /> New reconciliation
              </Button>
            }
          />
          {error && !response ? (
            <QueryError
              error={error}
              title="Could not load reconciliations"
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              data={rows}
              columns={columns}
              enableDrag={false}
              enableSelection={false}
              getRowId={(row) => row.id}
              pageIndex={page - 1}
              pageCount={response?.pagination.totalPages}
              onPageChange={(pageIndex, pageSize) => {
                setPage(pageIndex + 1);
                setLimit(pageSize);
              }}
              emptyMessage="No reconciliations found."
            />
          )}
        </>
      )}
    </ListPageShell>
  );
}
