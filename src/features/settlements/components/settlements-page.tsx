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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { formatDate } from "@/lib/utils";
import { formatAmount, SETTLEMENT_STATUS_LABELS } from "../lib/display";
import { useSettlementsQuery } from "../services";
import type { Settlement, SettlementStatus, SettlementsListParams } from "../types";
import { CreateSettlementDialog } from "./create-settlement-dialog";
import { ProcessSettlementDialog } from "./process-settlement-dialog";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(SETTLEMENT_STATUS_LABELS) as SettlementStatus[]).map((value) => ({
    value,
    label: SETTLEMENT_STATUS_LABELS[value],
  })),
];

export function SettlementsPage() {
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [creating, setCreating] = useState(false);
  const [processing, setProcessing] = useState<Settlement | null>(null);

  const params = useMemo<SettlementsListParams>(() => {
    const p: SettlementsListParams = { page, limit };
    if (statusFilter !== "all") p.status = statusFilter as SettlementStatus;
    return p;
  }, [page, limit, statusFilter]);

  const { data: response, isLoading, error, refetch } = useSettlementsQuery(params);

  // Search and date have no API support; applied to the current page only.
  const rows = useMemo(
    () =>
      (response?.data ?? []).filter(
        (row) =>
          rowMatchesSearch(row, searchQuery, [
            "settlementReference",
            "location.locationName",
          ]) && rowMatchesDateField(row.createdAt, dateFilter),
      ),
    [response, searchQuery, dateFilter],
  );

  const columns = useMemo<ColumnDef<Settlement>[]>(
    () => [
      {
        accessorKey: "settlementReference",
        header: "Reference",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.settlementReference}</span>
        ),
      },
      {
        id: "location",
        header: "Location",
        cell: ({ row }) => row.original.location?.locationName ?? "N/A",
      },
      {
        id: "period",
        header: "Period",
        cell: ({ row }) =>
          `${formatDate(row.original.periodStart)} - ${formatDate(row.original.periodEnd)}`,
      },
      { accessorKey: "transactionCount", header: "Txns" },
      {
        id: "gross",
        header: "Gross",
        cell: ({ row }) => formatAmount(row.original.grossAmount),
      },
      {
        id: "net",
        header: "Net payout",
        cell: ({ row }) => (
          <span className="font-medium">{formatAmount(row.original.netAmount)}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <div>
            <Badge variant="outline">{SETTLEMENT_STATUS_LABELS[row.original.status]}</Badge>
            {row.original.failureReason ? (
              <div className="text-destructive mt-1 text-xs">{row.original.failureReason}</div>
            ) : null}
          </div>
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
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => setProcessing(row.original)}>
                  Process payout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null,
      },
    ],
    [],
  );

  return (
    <ListPageShell
      title="Settlements"
      description="Batch completed payments per location and pay them out to the location's settlement account."
    >
      <CreateSettlementDialog open={creating} onOpenChange={setCreating} />
      <ProcessSettlementDialog
        settlement={processing}
        open={processing != null}
        onOpenChange={(open) => {
          if (!open) setProcessing(null);
        }}
      />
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
                aria-label="Filter by settlement status"
              />
            }
            trailing={
              <Button onClick={() => setCreating(true)}>
                <IconPlus /> New settlement
              </Button>
            }
          />
          {error && !response ? (
            <QueryError
              error={error}
              title="Could not load settlements"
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
              emptyMessage="No settlements found."
            />
          )}
        </>
      )}
    </ListPageShell>
  );
}
