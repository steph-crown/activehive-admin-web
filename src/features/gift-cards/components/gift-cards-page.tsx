import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { IconPlus } from "@tabler/icons-react";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import { TableFilterSelect } from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useToast } from "@/hooks/use-toast";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatDate } from "@/lib/utils";
import { useGiftCardsQuery, useVoidGiftCardMutation } from "../services";
import type { GiftCard, GiftCardStatus, GiftCardsParams } from "../types";
import { CreateGiftCardDialog } from "./create-gift-card-dialog";

const STATUS_LABELS: Record<GiftCardStatus, string> = {
  pending_payment: "Pending payment",
  active: "Active",
  redeemed: "Redeemed",
  cancelled: "Voided",
};

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_LABELS) as GiftCardStatus[]).map((value) => ({
    value,
    label: STATUS_LABELS[value],
  })),
];

export function GiftCardsPage() {
  const { showSuccess, showError } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim());
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [creating, setCreating] = useState(false);
  const [voiding, setVoiding] = useState<GiftCard | null>(null);

  const params = useMemo<GiftCardsParams>(() => {
    const p: GiftCardsParams = { page, limit };
    if (search) p.search = search;
    if (status !== "all") p.status = status as GiftCardStatus;
    return p;
  }, [page, limit, search, status]);

  const { data, isLoading, error, refetch } = useGiftCardsQuery(params);
  const voidMutation = useVoidGiftCardMutation();

  const confirmVoid = async () => {
    if (!voiding) return;
    try {
      await voidMutation.mutateAsync(voiding.id);
      showSuccess("Gift card voided", `${voiding.code} can no longer be redeemed.`);
      setVoiding(null);
    } catch (err) {
      setVoiding(null);
      showError("Could not void gift card", getApiErrorMessage(err, "Please try again."));
    }
  };

  const columns = useMemo<ColumnDef<GiftCard>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Code",
        cell: ({ row }) => <span className="font-mono text-sm">{row.original.code}</span>,
      },
      { accessorKey: "recipientEmail", header: "Recipient" },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => (
          <span className="tabular-nums">{formatMoneyDisplayAsNgn(Number(row.original.amount))}</span>
        ),
      },
      {
        accessorKey: "duration",
        header: "Duration",
        cell: ({ row }) => row.original.duration.replace(/_/g, " "),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <Badge variant="outline">{STATUS_LABELS[row.original.status]}</Badge>,
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const g = row.original;
          const voidable = g.status === "active" || g.status === "pending_payment";
          return voidable ? (
            <Button variant="outline" size="sm" onClick={() => setVoiding(g)}>
              Void
            </Button>
          ) : null;
        },
      },
    ],
    [],
  );

  return (
    <ListPageShell
      title="Gift Cards"
      description="Issue and void membership gift cards."
      actions={
        <Button onClick={() => setCreating(true)}>
          <IconPlus /> New gift card
        </Button>
      }
    >
      <CreateGiftCardDialog open={creating} onOpenChange={setCreating} />
      <ConfirmDialog
        open={voiding !== null}
        onOpenChange={(open) => {
          if (!open && !voidMutation.isPending) setVoiding(null);
        }}
        title="Void gift card"
        description={`Void ${voiding?.code ?? "this gift card"}? It can no longer be redeemed. A redeemed card cannot be voided.`}
        confirmLabel="Void"
        confirmVariant="destructive"
        isLoading={voidMutation.isPending}
        onConfirm={confirmVoid}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Input
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setPage(1);
          }}
          placeholder="Search by code or recipient email..."
          maxLength={100}
          className="h-10 min-w-[260px] flex-1 border-[#F4F4F4] bg-white"
        />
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
      </div>
      {isLoading && !data ? (
        <TableCardSkeleton rows={8} columns={6} />
      ) : error && !data ? (
        <QueryError error={error} title="Could not load gift cards" onRetry={() => void refetch()} />
      ) : (
        <DataTable
          data={data?.data ?? []}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No gift cards found."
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
