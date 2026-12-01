import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";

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
import { useLocationsQuery } from "@/features/locations/services";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { useLocationLedgerQuery } from "../services";
import { LedgerAdjustmentDialog } from "./ledger-adjustment-dialog";
import type { LedgerEntry, LedgerParams } from "../types";

const columns: ColumnDef<LedgerEntry>[] = [
  {
    accessorKey: "createdAt",
    header: "When",
    cell: ({ row }) => (
      <span className="text-sm whitespace-nowrap">
        {new Date(row.original.createdAt).toLocaleString()}
      </span>
    ),
  },
  {
    accessorKey: "transactionType",
    header: "Type",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium capitalize">
          {row.original.transactionType.replace(/_/g, " ")}
        </span>
        <span className="text-muted-foreground line-clamp-1 max-w-[260px] text-xs">
          {row.original.description ?? ""}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "entryType",
    header: "Direction",
    cell: ({ row }) => (
      <Badge variant={row.original.entryType === "credit" ? "default" : "secondary"} className="capitalize">
        {row.original.entryType}
      </Badge>
    ),
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => (
      <span className="text-sm tabular-nums">
        {row.original.entryType === "debit" ? "-" : "+"}
        {formatMoneyDisplayAsNgn(Number(row.original.amount))}
      </span>
    ),
  },
  {
    accessorKey: "balanceAfter",
    header: "Balance after",
    cell: ({ row }) => (
      <span className="text-sm tabular-nums">
        {formatMoneyDisplayAsNgn(Number(row.original.balanceAfter))}
      </span>
    ),
  },
];

export function LedgerPage() {
  const [locationId, setLocationId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [adjusting, setAdjusting] = useState(false);
  const [limit, setLimit] = useState(20);

  const locationsQuery = useLocationsQuery({ limit: 100 });
  const locationOptions = useMemo(
    () =>
      (locationsQuery.data?.data ?? []).map((l) => ({
        value: l.id,
        label: `${l.locationName}${l.gym?.name ? ` · ${l.gym.name}` : ""}`,
      })),
    [locationsQuery.data],
  );

  const params = useMemo<LedgerParams>(() => {
    const next: LedgerParams = { page, limit };
    if (dateFilter) {
      next.startDate = `${dateFilter}T00:00:00.000Z`;
      next.endDate = `${dateFilter}T23:59:59.999Z`;
    }
    return next;
  }, [page, limit, dateFilter]);

  const { data, isLoading, error, refetch } = useLocationLedgerQuery(
    locationId || undefined,
    params,
  );

  const entries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const all = data?.entries ?? [];
    if (!q) return all;
    return all.filter((e) =>
      [e.transactionType, e.description, e.referenceType].some((v) =>
        v?.toLowerCase().includes(q),
      ),
    );
  }, [data, searchQuery]);

  return (
    <ListPageShell
      title="Ledger"
      description="Money movements for a location. Pick a location to view its ledger, or record a manual adjustment."
      actions={
        <Button variant="outline" onClick={() => setAdjusting(true)}>
          New adjustment
        </Button>
      }
    >
      <LedgerAdjustmentDialog
        open={adjusting}
        onOpenChange={setAdjusting}
        locationId={locationId || undefined}
      />
      <TableFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search this page..."
        dateValue={dateFilter}
        onDateChange={(value) => {
          setDateFilter(value);
          setPage(1);
        }}
        extraFilters={
          <TableFilterSelect
            value={locationId}
            onValueChange={(value) => {
              setLocationId(value);
              setPage(1);
            }}
            placeholder="Select location"
            options={locationOptions}
            className="w-[260px]"
            aria-label="Select location"
          />
        }
      />
      {locationsQuery.error ? (
        <QueryError
          error={locationsQuery.error}
          title="Could not load locations"
          onRetry={() => void locationsQuery.refetch()}
        />
      ) : !locationId ? (
        <p className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
          Select a location to view its ledger.
        </p>
      ) : isLoading ? (
        <TableCardSkeleton rows={8} columns={5} />
      ) : error ? (
        <QueryError
          error={error}
          title="Could not load the ledger"
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="space-y-3">
          <p className="text-sm">
            Current balance:{" "}
            <span className="font-semibold tabular-nums">
              {formatMoneyDisplayAsNgn(Number(data?.balance ?? 0))}
            </span>
          </p>
          <DataTable
            data={entries}
            columns={columns}
            enableDrag={false}
            enableSelection={false}
            getRowId={(row) => row.id}
            emptyMessage="No ledger entries for this period."
            pageIndex={page - 1}
            pageCount={data?.totalPages ?? 1}
            onPageChange={(pageIndex, pageSize) => {
              setPage(pageIndex + 1);
              setLimit(pageSize);
            }}
          />
        </div>
      )}
    </ListPageShell>
  );
}
