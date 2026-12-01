import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { User } from "../types";
import { roleDisplayMap, type UserRole } from "../types/role";

type ViewUserDialogProps = {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <span className="text-muted-foreground">{label}</span>
      <p className="font-medium">{value}</p>
    </div>
  );
}

export function ViewUserDialog({
  user,
  open,
  onOpenChange,
}: Readonly<ViewUserDialogProps>) {
  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>Account information.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <Field label="Name" value={`${user.firstName} ${user.lastName}`.trim() || "—"} />
          <Field label="Email" value={user.email} />
          <Field label="Phone" value={user.phoneNumber ?? "—"} />
          <div className="grid gap-1">
            <span className="text-muted-foreground">Role</span>
            <Badge variant="outline" className="w-fit">
              {roleDisplayMap[user.role as UserRole] ?? user.role}
            </Badge>
          </div>
          <div className="grid gap-1">
            <span className="text-muted-foreground">Status</span>
            <Badge variant="outline" className="w-fit">
              {user.status}
            </Badge>
          </div>
          <Field
            label="Email verified"
            value={user.isEmailVerified ? "Verified" : "Not verified"}
          />
          <Field label="Created" value={formatDate(user.createdAt)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
