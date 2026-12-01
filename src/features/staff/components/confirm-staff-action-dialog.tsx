import { useState } from "react";

import {
  TypedConfirmField,
  isDeleteConfirmed,
} from "@/components/molecules/typed-confirm-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useActivateStaffMutation,
  useDeactivateStaffMutation,
  useDeleteStaffMutation,
} from "../services";
import type { Staff } from "../types";

type StaffActionType = "delete" | "activate" | "deactivate";

type ConfirmStaffActionDialogProps = {
  staff: Staff | null;
  action: StaffActionType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ConfirmStaffActionDialog({
  staff,
  action,
  open,
  onOpenChange,
}: Readonly<ConfirmStaffActionDialogProps>) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync: deleteStaff, isPending: deleting } =
    useDeleteStaffMutation();
  const { mutateAsync: deactivateStaff, isPending: deactivating } =
    useDeactivateStaffMutation();
  const { mutateAsync: activateStaff, isPending: activating } =
    useActivateStaffMutation();

  const [typedConfirmation, setTypedConfirmation] = useState("");
  const isPending = deleting || deactivating || activating;

  if (!staff) return null;

  const titles: Record<StaffActionType, string> = {
    delete: "Delete Staff",
    deactivate: "Deactivate Staff",
    activate: "Activate Staff",
  };

  const descriptions: Record<StaffActionType, string> = {
    delete:
      "Permanently delete this staff member? This cannot be undone. The account loses access immediately, and records linked to it (gyms, classes, check-ins, payments) may be affected or block the deletion.",
    deactivate:
      "Deactivate this staff member? They will no longer be able to sign in until reactivated.",
    activate:
      "Activate this staff member? They will regain access to the platform.",
  };

  const confirmLabel: Record<StaffActionType, string> = {
    delete: "Delete",
    deactivate: "Deactivate",
    activate: "Activate",
  };

  const handleConfirm = async () => {
    if (action === "delete" && !isDeleteConfirmed(typedConfirmation)) {
      showError("Confirmation needed", "Type DELETE to confirm this deletion.");
      return;
    }
    try {
      if (action === "delete") {
        await deleteStaff(staff.id);
      } else if (action === "deactivate") {
        await deactivateStaff(staff.id);
      } else {
        await activateStaff(staff.id);
      }
      showSuccess("Success", `${titles[action]} successful`);
      setTypedConfirmation("");
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Action failed. Please try again."));
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setTypedConfirmation("");
        onOpenChange(next);
      }}
      title={titles[action]}
      description={descriptions[action]}
      confirmLabel={confirmLabel[action]}
      confirmVariant={action === "delete" ? "destructive" : "default"}
      isLoading={isPending}
      onConfirm={handleConfirm}
    >
      <p className="font-medium">
        {staff.firstName} {staff.lastName}
      </p>
      <p className="text-muted-foreground text-xs">{staff.email}</p>
      {action === "delete" && (
        <TypedConfirmField
          value={typedConfirmation}
          onChange={setTypedConfirmation}
        />
      )}
    </ConfirmDialog>
  );
}
