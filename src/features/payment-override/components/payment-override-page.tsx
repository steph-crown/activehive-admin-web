import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { ListPageShell } from "@/components/layouts/list-page-shell";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useOverridePaymentStatusMutation } from "../services";
import type { PaymentStatus } from "../types";

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Pending",
  completed: "Completed",
  failed: "Failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const schema = yup.object({
  paymentId: yup
    .string()
    .trim()
    .matches(UUID_RE, "Enter the payment's UUID")
    .required("Payment ID is required"),
  status: yup
    .mixed<PaymentStatus>()
    .oneOf(Object.keys(STATUS_LABELS) as PaymentStatus[])
    .required("Select a status"),
  transactionId: yup.string().trim().default(""),
});

type FormValues = yup.InferType<typeof schema>;

export function PaymentOverridePage() {
  const { showSuccess, showError } = useToast();
  const { mutateAsync, isPending } = useOverridePaymentStatusMutation();
  const [pending, setPending] = useState<FormValues | null>(null);
  const [typed, setTyped] = useState("");

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { paymentId: "", status: "completed", transactionId: "" },
  });
  const status = form.watch("status");

  const handleConfirm = async () => {
    if (!pending) return;
    if (typed.trim() !== "CONFIRM") return;
    try {
      const result = await mutateAsync({
        paymentId: pending.paymentId,
        payload: {
          status: pending.status,
          ...(pending.status === "completed" && pending.transactionId
            ? { transactionId: pending.transactionId }
            : {}),
        },
      });
      showSuccess(
        "Payment updated",
        `Payment is ${STATUS_LABELS[result.status]?.toLowerCase() ?? result.status}. Repeating a completion on an already completed payment changes nothing.`,
      );
      setPending(null);
      setTyped("");
      form.reset({ paymentId: "", status: "completed", transactionId: "" });
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not update the payment."));
    }
  };

  return (
    <ListPageShell
      title="Payment Override"
      description="Manually set a payment's status, for example after an offline or bank-transfer payment that the gateway never reported."
    >
      <div className="max-w-xl space-y-4">
        <div className="border-destructive/40 rounded-lg border p-4 text-sm">
          Setting a payment to <strong>Completed</strong> activates the linked
          subscription or membership and books the payment in the ledger. There
          is no undo here and no reason is stored by the API, so keep your own
          record of why. The payment is not looked up first: check the ID
          carefully.
        </div>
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
              name="paymentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment ID</FormLabel>
                  <FormControl>
                    <Input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(Object.keys(STATUS_LABELS) as PaymentStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </SelectItem>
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
            <Button type="submit">Review change</Button>
          </form>
        </Form>
      </div>
      <ConfirmDialog
        open={pending != null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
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
            <dd className="font-mono text-xs">{pending?.paymentId}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">New status</dt>
            <dd className="font-semibold">{pending ? STATUS_LABELS[pending.status] : ""}</dd>
          </div>
          {pending?.status === "completed" && pending.transactionId ? (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Transaction ID</dt>
              <dd>{pending.transactionId}</dd>
            </div>
          ) : null}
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
