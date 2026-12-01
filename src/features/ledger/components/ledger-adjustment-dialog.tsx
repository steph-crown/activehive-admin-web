import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useCreateLedgerAdjustmentMutation } from "../services";
import type { LedgerAccountType } from "../types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACCOUNT_TYPE_LABELS: Record<LedgerAccountType, string> = {
  location: "Location",
  platform: "Platform",
  trainer: "Trainer",
  escrow: "Escrow",
};

const schema = yup.object({
  accountType: yup
    .string()
    .oneOf(Object.keys(ACCOUNT_TYPE_LABELS))
    .required("Choose an account type"),
  accountId: yup
    .string()
    .trim()
    .matches(UUID_RE, "Enter the account's UUID")
    .required("Account ID is required"),
  direction: yup.string().oneOf(["credit", "debit"]).required(),
  amount: yup
    .number()
    .typeError("Enter an amount")
    .moreThan(0, "Amount must be greater than zero")
    .test("decimals", "At most 2 decimal places", (v) =>
      v == null ? true : Math.round(v * 100) / 100 === v,
    )
    .required("Amount is required"),
  reason: yup
    .string()
    .trim()
    .required("A reason is required")
    .max(500, "At most 500 characters"),
});

type FormValues = yup.InferType<typeof schema>;

type Props = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** Pre-fills a location adjustment for the ledger currently viewed. */
  readonly locationId?: string;
};

export function LedgerAdjustmentDialog({ open, onOpenChange, locationId }: Props) {
  const { showSuccess, showError } = useToast();
  const mutation = useCreateLedgerAdjustmentMutation();
  const [pending, setPending] = useState<FormValues | null>(null);
  const defaults = (): FormValues => ({
    accountType: locationId ? "location" : "platform",
    accountId: locationId ?? "",
    direction: "credit",
    amount: 0,
    reason: "",
  });
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: defaults(),
  });

  useEffect(() => {
    if (open) form.reset(defaults());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, locationId, form]);

  const submit = async () => {
    if (!pending) return;
    try {
      await mutation.mutateAsync({
        accountType: pending.accountType as LedgerAccountType,
        accountId: pending.accountId,
        amount: pending.amount,
        isCredit: pending.direction === "credit",
        reason: pending.reason,
      });
      showSuccess("Adjustment recorded", "The ledger entry was created.");
      setPending(null);
      onOpenChange(false);
    } catch (error) {
      setPending(null);
      showError("Adjustment failed", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manual ledger adjustment</DialogTitle>
            <DialogDescription>
              Credits or debits an account directly. A debit cannot exceed the available
              balance. Adjustments are permanent and attributed to you.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((v) => setPending(v))} className="space-y-4">
              <FormField
                control={form.control}
                name="accountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {(Object.keys(ACCOUNT_TYPE_LABELS) as LedgerAccountType[]).map((t) => (
                          <SelectItem key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="accountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account ID</FormLabel>
                    <FormControl>
                      <Input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="direction"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Direction</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="credit">Credit (add)</SelectItem>
                          <SelectItem value="debit">Debit (remove)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (NGN)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" min={0} {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl><Textarea rows={3} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit">Review adjustment</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(o) => {
          if (!o && !mutation.isPending) setPending(null);
        }}
        title="Confirm ledger adjustment"
        description="This changes a balance immediately and cannot be undone."
        confirmLabel="Record adjustment"
        confirmVariant="destructive"
        isLoading={mutation.isPending}
        onConfirm={submit}
      >
        {pending ? (
          <dl className="space-y-1">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Account</dt>
              <dd>{ACCOUNT_TYPE_LABELS[pending.accountType as LedgerAccountType]}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Effect</dt>
              <dd className="font-semibold">
                {pending.direction === "credit" ? "+" : "-"}
                {formatMoneyDisplayAsNgn(pending.amount)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Reason</dt>
              <dd className="text-right">{pending.reason}</dd>
            </div>
          </dl>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
