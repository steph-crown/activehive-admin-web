import { useState } from "react";

import {
  TypedConfirmField,
  isDeleteConfirmed,
} from "@/components/molecules/typed-confirm-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useActivateAdminMutation,
  useDeactivateAdminMutation,
  useDeleteAdminMutation,
} from "../services";
import type { Admin } from "../types";

type AdminActionType = "delete" | "activate" | "deactivate";

type ConfirmAdminActionDialogProps = {
  admin: Admin | null;
  action: AdminActionType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ConfirmAdminActionDialog({
  admin,
  action,
  open,
  onOpenChange,
}: ConfirmAdminActionDialogProps) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync: deleteAdmin, isPending: deleting } =
    useDeleteAdminMutation();
  const { mutateAsync: deactivateAdmin, isPending: deactivating } =
    useDeactivateAdminMutation();
  const { mutateAsync: activateAdmin, isPending: activating } =
    useActivateAdminMutation();

  const [typedConfirmation, setTypedConfirmation] = useState("");
  const isPending = deleting || deactivating || activating;

  if (!admin) return null;

  const titles: Record<AdminActionType, string> = {
    delete: "Delete Admin",
    deactivate: "Deactivate Admin",
    activate: "Activate Admin",
  };

  const descriptions: Record<AdminActionType, string> = {
    delete:
      "Permanently delete this admin user? This cannot be undone. The account loses access immediately, and records linked to it (gyms, classes, check-ins, payments) may be affected or block the deletion.",
    deactivate:
      "Deactivate this admin user? They will no longer be able to sign in until reactivated.",
    activate:
      "Activate this admin user? They will regain access to the admin dashboard.",
  };

  const confirmLabel: Record<AdminActionType, string> = {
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
        await deleteAdmin(admin.id);
      } else if (action === "deactivate") {
        await deactivateAdmin(admin.id);
      } else {
        await activateAdmin(admin.id);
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
        {admin.firstName} {admin.lastName}
      </p>
      <p className="text-muted-foreground text-xs">{admin.email}</p>
      {action === "delete" && (
        <TypedConfirmField
          value={typedConfirmation}
          onChange={setTypedConfirmation}
        />
      )}
    </ConfirmDialog>
  );
}
