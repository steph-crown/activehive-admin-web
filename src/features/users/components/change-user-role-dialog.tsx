import { useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { useUpdateUserRoleMutation } from "../services";
import type { User } from "../types";

const ROLE_CHOICES = [
  { value: "admin", label: "Admin" },
  { value: "gym_owner", label: "Gym owner" },
  { value: "staff", label: "Staff" },
  { value: "trainer", label: "Trainer" },
  { value: "member", label: "Member" },
];

type ChangeUserRoleDialogProps = {
  readonly user: User | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

export function ChangeUserRoleDialog({
  user,
  open,
  onOpenChange,
}: ChangeUserRoleDialogProps) {
  const { showSuccess, showError } = useToast();
  const mutation = useUpdateUserRoleMutation();
  const [role, setRole] = useState("");

  useEffect(() => {
    if (open && user) setRole(user.role);
  }, [open, user]);

  if (!user) return null;

  const unchanged = role === user.role;

  const handleConfirm = async () => {
    try {
      await mutation.mutateAsync({ userId: user.id, role });
      showSuccess("Role updated", `${user.email} is now ${role.replace("_", " ")}.`);
      onOpenChange(false);
    } catch (error) {
      showError("Could not change role", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Change user role"
      description="Changing a role immediately changes what this account can access. It does not create or remove the related gym, trainer or staff records."
      confirmLabel={unchanged ? "Choose a different role" : "Change role"}
      confirmVariant="destructive"
      isLoading={mutation.isPending}
      onConfirm={unchanged ? () => undefined : handleConfirm}
    >
      <p className="font-medium">
        {user.firstName} {user.lastName}
      </p>
      <p className="text-muted-foreground mb-3 text-xs">{user.email}</p>
      <Label className="mb-1.5 block text-xs">Role</Label>
      <Select value={role} onValueChange={setRole}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLE_CHOICES.map((choice) => (
            <SelectItem key={choice.value} value={choice.value}>
              {choice.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </ConfirmDialog>
  );
}
