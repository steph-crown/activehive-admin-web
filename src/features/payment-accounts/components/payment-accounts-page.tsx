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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { formatDate } from "@/lib/utils";
import {
  useDeletePaymentAccountMutation,
  usePaymentAccountsQuery,
  useSetDefaultPaymentAccountMutation,
  useSetPaymentAccountActiveMutation,
} from "../services";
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

type ColumnActions = {
  onEdit: (a: PaymentAccount) => void;
  onToggleActive: (a: PaymentAccount) => void;
  onSetDefault: (a: PaymentAccount) => void;
  onDelete: (a: PaymentAccount) => void;
};

const buildColumns = (actions: ColumnActions): ColumnDef<PaymentAccount>[] => [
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
  {
    id: "actions",
    cell: ({ row }) => {
      const a = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground size-8">
              <IconDotsVertical />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => actions.onEdit(a)}>Edit</DropdownMenuItem>
            {a.isDefault ? null : (
              <DropdownMenuItem disabled={!a.isActive} onSelect={() => actions.onSetDefault(a)}>
                Set as default
              </DropdownMenuItem>
            )}
            {a.isDefault ? (
              <DropdownMenuItem disabled>
                Default account cannot be deactivated or deleted
              </DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem onSelect={() => actions.onToggleActive(a)}>
                  {a.isActive ? "Deactivate" : "Activate"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onSelect={() => actions.onDelete(a)}>
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export function PaymentAccountsPage() {
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PaymentAccount | null>(null);
  const [deleting, setDeleting] = useState<PaymentAccount | null>(null);
  const [defaulting, setDefaulting] = useState<PaymentAccount | null>(null);
  const { showSuccess, showError } = useToast();
  const activeMutation = useSetPaymentAccountActiveMutation();
  const defaultMutation = useSetDefaultPaymentAccountMutation();
  const deleteMutation = useDeletePaymentAccountMutation();

  const toggleActive = async (account: PaymentAccount) => {
    try {
      await activeMutation.mutateAsync({ id: account.id, active: !account.isActive });
      showSuccess("Success", `Account ${account.isActive ? "deactivated" : "activated"}`);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not update the account."));
    }
  };

  const confirmDefault = async () => {
    if (!defaulting) return;
    try {
      await defaultMutation.mutateAsync(defaulting.id);
      showSuccess("Success", `"${defaulting.name}" is now the default account`);
      setDefaulting(null);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not set the default account."));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      showSuccess("Success", "Payment account deleted");
      setDeleting(null);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not delete the account."));
    }
  };

  const columns = useMemo(
    () =>
      buildColumns({
        onEdit: setEditing,
        onToggleActive: (a) => void toggleActive(a),
        onSetDefault: setDefaulting,
        onDelete: setDeleting,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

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
      <CreatePaymentAccountDialog
        open={editing !== null}
        account={editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      />
      <ConfirmDialog
        open={defaulting !== null}
        onOpenChange={(open) => {
          if (!open && !defaultMutation.isPending) setDefaulting(null);
        }}
        title="Set default account"
        description="Payers are directed to the default account. The current default stops being the default."
        confirmLabel="Set as default"
        isLoading={defaultMutation.isPending}
        onConfirm={confirmDefault}
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleting(null);
        }}
        title="Delete payment account"
        description={`Delete "${deleting?.name ?? ""}" permanently? This cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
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
