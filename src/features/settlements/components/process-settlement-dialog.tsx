import { useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatAmount } from "../lib/display";
import { useProcessSettlementMutation } from "../services";
import type { Settlement } from "../types";

type ProcessSettlementDialogProps = {
  settlement: Settlement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ProcessSettlementDialog({
  settlement,
  open,
  onOpenChange,
}: Readonly<ProcessSettlementDialogProps>) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync, isPending } = useProcessSettlementMutation();
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (open) setTyped("");
  }, [open]);

  if (!settlement) return null;
  const bank = settlement.bankAccount;
  const confirmed = typed.trim() === "PAY";

  const handleConfirm = async () => {
    if (!confirmed) return;
    try {
      const result = await mutateAsync(settlement.id);
      if (result.status === "failed") {
        // The API answers 200 with a failed row, e.g. when the available
        // balance no longer covers the payout.
        showError(
          "Settlement failed",
          result.failureReason ?? `${result.settlementReference} could not be paid out.`,
        );
      } else if (result.status === "processing") {
        showSuccess(
          "Transfer in progress",
          `${result.settlementReference} is still processing. The status updates when the gateway confirms the transfer.`,
        );
      } else {
        showSuccess(
          "Settlement submitted",
          `${result.settlementReference} is now ${result.status}.`,
        );
      }
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not process the settlement."));
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Process settlement and pay out"
      description="This starts a real bank transfer through the payment gateway. It cannot be undone from this screen."
      confirmLabel="Pay out"
      confirmVariant="destructive"
      isLoading={isPending}
      onConfirm={handleConfirm}
    >
      <dl className="space-y-1">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Reference</dt>
          <dd className="font-mono text-xs">{settlement.settlementReference}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Location</dt>
          <dd>{settlement.location?.locationName ?? settlement.locationId}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Gross / fee</dt>
          <dd>
            {formatAmount(settlement.grossAmount)} / {formatAmount(settlement.platformFee)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 font-semibold">
          <dt>Amount to transfer</dt>
          <dd>{formatAmount(settlement.netAmount)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Destination</dt>
          <dd className="text-right">
            {bank
              ? [bank.accountName, bank.bankName, bank.accountNumber]
                  .filter((p): p is string => typeof p === "string" && p !== "")
                  .join(" · ")
              : "No bank account on record"}
          </dd>
        </div>
      </dl>
      <div className="mt-3 space-y-1.5">
        <Label htmlFor="settlement-confirm" className="text-xs">
          Type PAY to confirm
        </Label>
        <Input
          id="settlement-confirm"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          placeholder="PAY"
        />
      </div>
    </ConfirmDialog>
  );
}
