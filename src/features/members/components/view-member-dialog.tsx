import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { QueryError } from "@/components/molecules/query-error";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { useMemberDetailQuery } from "../services";
import type { Member } from "../types";

type ViewMemberDialogProps = {
  member: Member | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ViewMemberDialog({
  member,
  open,
  onOpenChange,
}: ViewMemberDialogProps) {
  const {
    data: detail,
    isLoading,
    error,
    refetch,
  } = useMemberDetailQuery(open ? member?.id : undefined);

  if (!member) return null;

  const memberships = detail?.memberships ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Member Details</DialogTitle>
          <DialogDescription>
            Account and membership information.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="grid gap-1">
            <span className="text-muted-foreground">Name</span>
            <p className="font-medium">
              {member.firstName} {member.lastName}
            </p>
          </div>
          <div className="grid gap-1">
            <span className="text-muted-foreground">Email</span>
            <p className="font-medium">{member.email}</p>
          </div>
          <div className="grid gap-1">
            <span className="text-muted-foreground">Phone</span>
            <p className="font-medium">{member.phoneNumber ?? "—"}</p>
          </div>
          <div className="grid gap-1">
            <span className="text-muted-foreground">Status</span>
            <Badge variant="outline" className="w-fit">
              {member.status}
            </Badge>
          </div>
          <div className="grid gap-1">
            <span className="text-muted-foreground">Email verified</span>
            <p className="font-medium">
              {member.isEmailVerified ? "Verified" : "Not verified"}
            </p>
          </div>
          <div className="grid gap-2">
            <span className="text-muted-foreground">Memberships</span>
            {isLoading ? (
              <p className="text-muted-foreground">Loading memberships...</p>
            ) : error ? (
              <QueryError
                error={error}
                title="Could not load membership details"
                onRetry={() => void refetch()}
              />
            ) : memberships.length === 0 ? (
              <p className="font-medium">No memberships</p>
            ) : (
              <ul className="divide-y rounded-md border">
                {memberships.map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="font-medium">{m.gym?.name ?? "Unknown gym"}</p>
                      <p className="text-muted-foreground text-xs">
                        {m.plan?.name ?? "No plan"}
                        {m.startDate ? ` · ${formatDate(m.startDate)}` : ""}
                        {m.endDate ? ` to ${formatDate(m.endDate)}` : ""}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge variant="outline" className="capitalize">{m.status}</Badge>
                      {m.price != null ? (
                        <p className="text-muted-foreground mt-1 text-xs">
                          {formatMoneyDisplayAsNgn(m.price)}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 ">
            <div className="grid gap-1">
              <span className="text-muted-foreground">Created</span>
              <p className="font-medium">{formatDate(member.createdAt)}</p>
            </div>
            <div className="grid gap-1">
              <span className="text-muted-foreground">Updated</span>
              <p className="font-medium">{formatDate(member.updatedAt)}</p>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="button" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
