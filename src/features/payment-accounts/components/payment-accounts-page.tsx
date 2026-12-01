import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { IconPlus } from "@tabler/icons-react";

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
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { formatDate } from "@/lib/utils";
import { usePaymentAccountsQuery } from "../services";
import type { AccountType, PaymentAccount } from "../types";
import {
  ACCOUNT_TYPE_LABELS,
  CreatePaymentAccountDialog,
} from "./create-payment-account-dialog";

const TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  ...(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((value) => ({
    value,
    label: ACCOUNT_TYPE_LABELS[value],
  })),
];

function describeDetails(account: PaymentAccount): string {
  const d = account.accountDetails;
  const parts =
    account.accountType === "bank_account"
      ? [d.bankName, d.accountName, d.accountNumber]
      : account.accountType === "mobile_money"
        ? [d.provider, d.phoneNumber]
        : [d.gatewayName, d.gatewayAccountId];
  return parts.filter((p): p is string => typeof p === "string" && p !== "").join(" · ") || "N/A";
}

const columns: ColumnDef<PaymentAccount>[] = [
  {
    accessorKey: "name",
    header: "Account",
    cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
  },
  {
    accessorKey: "accountType",
    header: "Type",
    cell: ({ row }) => ACCOUNT_TYPE_LABELS[row.original.accountType],
  },
  {
    id: "details",
    header: "Details",
    cell: ({ row }) => <span className="text-sm">{describeDetails(row.original)}</span>,
  },
  {
    id: "flags",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex gap-1.5">
        <Badge variant="outline">{row.original.isActive ? "Active" : "Inactive"}</Badge>
        {row.original.isDefault ? <Badge>Default</Badge> : null}
      </div>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
];

export function PaymentAccountsPage() {
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [creating, setCreating] = useState(false);

  const { data, isLoading, error, refetch } = usePaymentAccountsQuery();

  const rows = useMemo(
    () =>
      (data ?? []).filter((row) => {
        if (typeFilter !== "all" && row.accountType !== typeFilter) return false;
        if (
          !rowMatchesSearch(row, searchQuery, [
            "name",
            "accountDetails.bankName",
            "accountDetails.accountName",
            "accountDetails.provider",
            "accountDetails.gatewayName",
          ])
        ) {
          return false;
        }
        return rowMatchesDateField(row.createdAt, dateFilter);
      }),
    [data, typeFilter, searchQuery, dateFilter],
  );

  return (
    <ListPageShell
      title="Payment Accounts"
      description="Platform accounts that receive payments. The default account is the one payers are directed to."
    >
      <CreatePaymentAccountDialog open={creating} onOpenChange={setCreating} />
      {isLoading && !data ? (
        <TableCardSkeleton rows={6} columns={5} />
      ) : (
        <>
          <TableFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchPlaceholder="Search accounts..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <TableFilterSelect
                value={typeFilter}
                onValueChange={setTypeFilter}
                placeholder="Type"
                options={TYPE_OPTIONS}
                aria-label="Filter by account type"
              />
            }
            trailing={
              <Button onClick={() => setCreating(true)}>
                <IconPlus /> New account
              </Button>
            }
          />
          {error && !data ? (
            <QueryError
              error={error}
              title="Could not load payment accounts"
              onRetry={() => void refetch()}
            />
          ) : (
            <DataTable
              data={rows}
              columns={columns}
              enableDrag={false}
              enableSelection={false}
              getRowId={(row) => row.id}
              emptyMessage="No payment accounts found."
            />
          )}
        </>
      )}
    </ListPageShell>
  );
}
