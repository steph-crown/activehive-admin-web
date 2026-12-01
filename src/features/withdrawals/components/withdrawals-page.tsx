import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import { TableFilterSelect } from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { useWithdrawalQuery, useWithdrawalsQuery } from "../services";
import type { Withdrawal, WithdrawalStatus, WithdrawalsParams } from "../types";

const STATUS_LABELS: Record<WithdrawalStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_LABELS) as WithdrawalStatus[]).map((value) => ({
    value,
    label: STATUS_LABELS[value],
  })),
];

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children ?? "—"}</dd>
    </div>
  );
}

function WithdrawalDetailDialog({
  id,
  onClose,
}: {
  readonly id: string | null;
  readonly onClose: () => void;
}) {
  const { data, isLoading, error, refetch } = useWithdrawalQuery(id);
  return (
    <Dialog open={id !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Withdrawal</DialogTitle>
          <DialogDescription>
            Read-only. Account numbers are masked to the last four digits.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : error || !data ? (
          <QueryError error={error} title="Could not load withdrawal" onRetry={() => void refetch()} />
        ) : (
          <dl className="divide-y text-sm">
            <Row label="Amount">{formatMoneyDisplayAsNgn(data.amount)}</Row>
            <Row label="Status">{STATUS_LABELS[data.status]}</Row>
            <Row label="Gym">{data.location?.gym?.name}</Row>
            <Row label="Location">{data.location?.name}</Row>
            <Row label="Requested by">
              {data.requestedBy ? `${data.requestedBy.name} (${data.requestedBy.email})` : null}
            </Row>
            <Row label="Bank">{data.settlementAccount?.bankName}</Row>
            <Row label="Account name">{data.settlementAccount?.accountName}</Row>
            <Row label="Account number">
              <span className="font-mono">{data.settlementAccount?.accountNumber}</span>
            </Row>
            <Row label="Transfer reference">{data.transferReference}</Row>
            <Row label="Requested">{new Date(data.createdAt).toLocaleString()}</Row>
            <Row label="Processed">
              {data.processedAt ? new Date(data.processedAt).toLocaleString() : null}
            </Row>
            {data.failureReason ? <Row label="Failure reason">{data.failureReason}</Row> : null}
            {data.notes ? <Row label="Notes">{data.notes}</Row> : null}
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function WithdrawalsPage() {
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openId, setOpenId] = useState<string | null>(null);

  const params = useMemo<WithdrawalsParams>(() => {
    const p: WithdrawalsParams = { page, limit };
    if (status !== "all") p.status = status as WithdrawalStatus;
    if (dateFrom) p.dateFrom = dateFrom;
    if (dateTo) p.dateTo = dateTo;
    return p;
  }, [page, limit, status, dateFrom, dateTo]);

  const { data, isLoading, error, refetch } = useWithdrawalsQuery(params);

  const columns = useMemo<ColumnDef<Withdrawal>[]>(
    () => [
      {
        id: "gym",
        header: "Gym / Location",
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.location?.gym?.name ?? "—"}</div>
            <div className="text-muted-foreground text-xs">{row.original.location?.name ?? ""}</div>
          </div>
        ),
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMoneyDisplayAsNgn(row.original.amount)}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <Badge variant="outline">{STATUS_LABELS[row.original.status]}</Badge>,
      },
      {
        id: "account",
        header: "Account",
        cell: ({ row }) => {
          const a = row.original.settlementAccount;
          if (!a) return <span className="text-muted-foreground">—</span>;
          return (
            <span className="text-sm">
              {[a.bankName, a.accountNumber].filter(Boolean).join(" · ") || "—"}
            </span>
          );
        },
      },
      {
        id: "requestedBy",
        header: "Requested by",
        cell: ({ row }) => <span className="text-sm">{row.original.requestedBy?.name ?? "—"}</span>,
      },
      {
        accessorKey: "createdAt",
        header: "Requested",
        cell: ({ row }) => (
          <span className="text-sm whitespace-nowrap">
            {new Date(row.original.createdAt).toLocaleString()}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <Button variant="outline" size="sm" onClick={() => setOpenId(row.original.id)}>
            View
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <ListPageShell
      title="Withdrawals"
      description="Read-only oversight of withdrawal requests from gym locations."
    >
      <WithdrawalDetailDialog id={openId} onClose={() => setOpenId(null)} />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <TableFilterSelect
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          placeholder="Status"
          options={STATUS_OPTIONS}
          aria-label="Filter by status"
        />
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          From
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="h-10 w-[150px] border-[#F4F4F4] bg-white"
          />
        </label>
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          To
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="h-10 w-[150px] border-[#F4F4F4] bg-white"
          />
        </label>
      </div>
      {isLoading && !data ? (
        <TableCardSkeleton rows={8} columns={6} />
      ) : error && !data ? (
        <QueryError error={error} title="Could not load withdrawals" onRetry={() => void refetch()} />
      ) : (
        <DataTable
          data={data?.data ?? []}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No withdrawals found."
          pageIndex={page - 1}
          pageCount={data?.pagination.totalPages}
          onPageChange={(pageIndex, pageSize) => {
            setPage(pageIndex + 1);
            setLimit(pageSize);
          }}
        />
      )}
    </ListPageShell>
  );
}
