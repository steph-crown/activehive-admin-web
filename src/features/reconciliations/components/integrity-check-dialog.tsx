import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatAmount } from "@/features/settlements/lib/display";
import { useIntegrityCheckMutation } from "../services";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function IntegrityCheckDialog({ open, onOpenChange }: Readonly<Props>) {
  const { showError } = useToast();
  const { mutateAsync, isPending, data, reset } = useIntegrityCheckMutation();

  const run = async () => {
    try {
      await mutateAsync({});
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "The integrity check failed."));
    }
  };

  const missing = data?.paymentsMissingLedgerEntries ?? [];
  const drifts = data?.balanceDrifts ?? [];

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Payment and ledger integrity check</DialogTitle>
          <DialogDescription>
            Looks for completed payments with no ledger entry and locations whose
            balance drifted from the ledger. It never changes balances; if it
            finds something it records a discrepancy reconciliation and alerts
            the team channel.
          </DialogDescription>
        </DialogHeader>
        {data ? (
          <div className="space-y-3 text-sm">
            <p>
              Checked {data.paymentsChecked} payment(s) over the last {data.lookbackDays} day(s).
            </p>
            {missing.length === 0 && drifts.length === 0 ? (
              <p className="font-medium">No discrepancies found.</p>
            ) : (
              <>
                <section>
                  <h3 className="font-semibold">
                    Payments without a ledger entry ({missing.length})
                  </h3>
                  <ul className="text-muted-foreground list-disc pl-5">
                    {missing.map((m) => (
                      <li key={m.paymentId} className="font-mono text-xs">
                        {m.reference ?? m.paymentId}
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h3 className="font-semibold">Balance drifts ({drifts.length})</h3>
                  <ul className="text-muted-foreground list-disc pl-5">
                    {drifts.map((d) => (
                      <li key={d.locationId} className="text-xs">
                        {d.locationId}: actual {formatAmount(d.actualAvailableBalance)}, expected{" "}
                        {formatAmount(d.expectedAvailableBalance)}
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            )}
          </div>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button type="button" onClick={() => void run()} loading={isPending}>
            {data ? "Run again" : "Run check"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
