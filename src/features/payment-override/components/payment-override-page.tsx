import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useToast } from "@/hooks/use-toast";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useAdminPaymentsQuery,
  useOverridePaymentStatusMutation,
} from "../services";
import type { AdminPayment, AdminPaymentsParams, PaymentStatus } from "../types";

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Pending",
  completed: "Completed",
  failed: "Failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_LABELS) as PaymentStatus[]).map((value) => ({
    value,
    label: STATUS_LABELS[value],
  })),
];

const TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "subscription", label: "Subscription" },
  { value: "membership", label: "Membership" },
];

const schema = yup.object({
  status: yup
    .mixed<PaymentStatus>()
    .oneOf(Object.keys(STATUS_LABELS) as PaymentStatus[])
    .required("Select a status"),
  transactionId: yup.string().trim().max(200, "At most 200 characters").default(""),
  reason: yup
    .string()
    .trim()
    .required("A reason is required")
    .max(500, "At most 500 characters"),
});

type FormValues = yup.InferType<typeof schema>;

function payerName(p: AdminPayment): string {
  const name = [p.payer?.firstName, p.payer?.lastName].filter(Boolean).join(" ").trim();
  return name || p.payer?.email || "Unknown payer";
}

export function PaymentOverridePage() {
  const { showSuccess, showError } = useToast();
  const { mutateAsync, isPending } = useOverridePaymentStatusMutation();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim());
  const [referenceInput, setReferenceInput] = useState("");
  const reference = useDebouncedValue(referenceInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selected, setSelected] = useState<AdminPayment | null>(null);
  const [pending, setPending] = useState<FormValues | null>(null);
  const [typed, setTyped] = useState("");

  const params = useMemo<AdminPaymentsParams>(() => {
    const p: AdminPaymentsParams = { page, limit };
    if (search) p.search = search;
    if (reference) p.reference = reference;
    if (statusFilter !== "all") p.status = statusFilter as PaymentStatus;
    if (typeFilter !== "all") p.paymentType = typeFilter as "subscription" | "membership";
    if (dateFilter) {
      p.dateFrom = `${dateFilter}T00:00:00.000Z`;
      p.dateTo = `${dateFilter}T23:59:59.999Z`;
    }
    return p;
  }, [page, limit, search, reference, statusFilter, typeFilter, dateFilter]);

  const { data, isLoading, error, refetch } = useAdminPaymentsQuery(params);

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { status: "completed", transactionId: "", reason: "" },
  });
  const status = form.watch("status");

  const choose = (payment: AdminPayment) => {
    setSelected(payment);
    form.reset({
      status: "completed",
      transactionId: "",
      reason: "",
    });
  };

  const handleConfirm = async () => {
    if (!pending || !selected) return;
    if (typed.trim() !== "CONFIRM") return;
    try {
      const result = await mutateAsync({
        paymentId: selected.id,
        payload: {
          status: pending.status,
          reason: pending.reason,
          ...(pending.status === "completed" && pending.transactionId
            ? { transactionId: pending.transactionId }
            : {}),
        },
      });
      showSuccess(
        "Payment updated",
        `Payment is ${STATUS_LABELS[result.status]?.toLowerCase() ?? result.status}. Setting the status a payment already has changes nothing.`,
      );
      setPending(null);
      setSelected(null);
      setTyped("");
    } catch (err) {
      setPending(null);
      showError("Could not update the payment", getApiErrorMessage(err, "Please try again."));
    }
  };

  const columns = useMemo<ColumnDef<AdminPayment>[]>(
    () => [
      {
        accessorKey: "reference",
        header: "Reference",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.reference ?? "—"}</span>
        ),
      },
      {
        id: "payer",
        header: "Payer",
        cell: ({ row }) => (
          <div>
            <div className="text-sm font-medium">{payerName(row.original)}</div>
            <div className="text-muted-foreground text-xs">
              {row.original.gym?.name ?? row.original.location?.locationName ?? ""}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "paymentType",
        header: "Type",
        cell: ({ row }) => <span className="text-sm capitalize">{row.original.paymentType}</span>,
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => (
          <span className="text-sm tabular-nums">
            {formatMoneyDisplayAsNgn(Number(row.original.amount))}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="outline">{STATUS_LABELS[row.original.status]}</Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => (
          <span className="text-sm whitespace-nowrap">
            {new Date(row.original.createdAt).toLocaleString()}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <Button size="sm" variant="outline" onClick={() => choose(row.original)}>
            Select
          </Button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const alreadyCompleted = selected?.status === "completed";

  return (
    <ListPageShell
      title="Payment Override"
      description="Find a payment, then manually set its status, for example after an offline or bank-transfer payment the gateway never reported."
    >
      <div className="border-destructive/40 mb-4 rounded-lg border p-4 text-sm">
        Setting a payment to <strong>Completed</strong> activates the linked subscription
        or membership and books the payment in the ledger. A reason is required and is
        stored with the change. A payment that is already completed cannot be overridden
        to another status.
      </div>
      <TableFilterBar
        searchValue={searchInput}
        onSearchChange={(v) => {
          setSearchInput(v);
          setPage(1);
        }}
        searchPlaceholder="Search by payer name or email..."
        dateValue={dateFilter}
        onDateChange={(v) => {
          setDateFilter(v);
          setPage(1);
        }}
        extraFilters={
          <>
            <Input
              value={referenceInput}
              onChange={(e) => {
                setReferenceInput(e.target.value);
                setPage(1);
              }}
              placeholder="Reference"
              aria-label="Search by payment reference"
              className="h-10 w-[160px] border-[#F4F4F4] bg-white"
            />
            <TableFilterSelect
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
              placeholder="Status"
              options={STATUS_FILTER_OPTIONS}
              aria-label="Filter by status"
            />
            <TableFilterSelect
              value={typeFilter}
              onValueChange={(v) => {
                setTypeFilter(v);
                setPage(1);
              }}
              placeholder="Type"
              options={TYPE_FILTER_OPTIONS}
              aria-label="Filter by payment type"
            />
          </>
        }
      />
      {isLoading && !data ? (
        <TableCardSkeleton rows={8} columns={6} />
      ) : error && !data ? (
        <QueryError error={error} title="Could not load payments" onRetry={() => void refetch()} />
      ) : (
        <DataTable
          data={data?.data ?? []}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No payments match these filters."
          pageIndex={page - 1}
          pageCount={data?.pagination.totalPages}
          onPageChange={(pageIndex, pageSize) => {
            setPage(pageIndex + 1);
            setLimit(pageSize);
          }}
        />
      )}

      <Dialog
        open={selected !== null && pending === null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Override payment status</DialogTitle>
            <DialogDescription>
              {selected
                ? `${selected.reference ?? selected.id} · ${payerName(selected)} · ${formatMoneyDisplayAsNgn(Number(selected.amount))}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          {alreadyCompleted ? (
            <p className="text-destructive rounded-md border border-dashed p-3 text-sm" role="alert">
              This payment is already completed. A completed payment cannot be overridden to
              another status; the server rejects the change.
            </p>
          ) : null}
          <p className="text-sm">
            Current status: <strong>{selected ? STATUS_LABELS[selected.status] : ""}</strong>
          </p>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((values) => {
                setTyped("");
                setPending(values);
              })}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(Object.keys(STATUS_LABELS) as PaymentStatus[]).map((s) => (
                          <SelectItem key={s} value={s}>{STATUS_LABELS[s]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {status === "completed" ? (
                <FormField
                  control={form.control}
                  name="transactionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction ID (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Bank or gateway reference" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl>
                      <Textarea rows={3} placeholder="Why is this being changed?" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={alreadyCompleted}>
                  Review change
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) setPending(null);
        }}
        title="Confirm payment status change"
        description={
          pending?.status === "completed"
            ? "This marks the payment as paid, activates the linked subscription or membership, and books it in the ledger."
            : `This sets the payment to ${pending ? STATUS_LABELS[pending.status] : ""}. It does not refund or reverse anything already booked.`
        }
        confirmLabel="Apply change"
        confirmVariant="destructive"
        isLoading={isPending}
        onConfirm={handleConfirm}
      >
        <dl className="space-y-1">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Payment</dt>
            <dd className="font-mono text-xs">{selected?.reference ?? selected?.id}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">New status</dt>
            <dd className="font-semibold">{pending ? STATUS_LABELS[pending.status] : ""}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Reason</dt>
            <dd className="text-right">{pending?.reason}</dd>
          </div>
        </dl>
        <div className="mt-3 space-y-1.5">
          <Label htmlFor="override-confirm" className="text-xs">
            Type CONFIRM to continue
          </Label>
          <Input
            id="override-confirm"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            placeholder="CONFIRM"
          />
        </div>
      </ConfirmDialog>
    </ListPageShell>
  );
}
