import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
        await deactivateOwner(owner.id);
      }
      showSuccess("Success", `${confirmLabel}d gym owner successfully`);
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Action failed. Please try again."));
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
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
    </ConfirmDialog>
  );
}
