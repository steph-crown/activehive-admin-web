import { useState } from "react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useActivateGymOwnerMutation,
  useDeactivateGymOwnerMutation,
} from "../services";
import type { GymOwner } from "../types";

type GymOwnerActionType = "activate" | "deactivate";

type ConfirmGymOwnerStatusDialogProps = {
  owner: GymOwner | null;
  action: GymOwnerActionType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ConfirmGymOwnerStatusDialog({
  owner,
  action,
  open,
  onOpenChange,
}: ConfirmGymOwnerStatusDialogProps) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync: deactivateOwner, isPending: deactivating } =
    useDeactivateGymOwnerMutation();
  const { mutateAsync: activateOwner, isPending: activating } =
    useActivateGymOwnerMutation();

  const isPending = deactivating || activating;
  const [reason, setReason] = useState("");

  if (!owner) return null;

  const isActivate = action === "activate";

  const title = isActivate ? "Activate Gym Owner" : "Deactivate Gym Owner";
  const description = isActivate
    ? "Activate this gym owner. This also re-enables every gym they own, including any that were deactivated individually."
    : "Deactivate this gym owner and all their gyms. Their locations are not changed. They cannot access the platform until reactivated.";

  const confirmLabel = isActivate ? "Activate" : "Deactivate";

  const handleConfirm = async () => {
    try {
      if (isActivate) {
        await activateOwner(owner.id);
      } else {
        await deactivateOwner({ id: owner.id, reason: reason.trim() || undefined });
      }
      showSuccess("Success", `${confirmLabel}d gym owner successfully`);
      setReason("");
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Action failed. Please try again."));
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setReason("");
        onOpenChange(next);
      }}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      isLoading={isPending}
      onConfirm={handleConfirm}
    >
      <p className="font-medium">
        {owner.firstName} {owner.lastName}
      </p>
      <p className="text-muted-foreground text-xs">{owner.email}</p>
      {!isActivate && (
        <div className="mt-3 space-y-1.5">
          <label htmlFor="deactivate-owner-reason" className="text-xs font-medium">
            Reason (optional, recorded in the audit trail)
          </label>
          <Textarea
            id="deactivate-owner-reason"
            value={reason}
            maxLength={500}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
          />
        </div>
      )}
    </ConfirmDialog>
  );
}
