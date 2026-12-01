import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { PlatformChallenge } from "../types";

type ConfirmDeleteChallengeDialogProps = {
  readonly challenge: PlatformChallenge | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly isLoading?: boolean;
  readonly onConfirm: () => void;
};

export function ConfirmDeleteChallengeDialog({
  challenge,
  open,
  onOpenChange,
  isLoading = false,
  onConfirm,
}: ConfirmDeleteChallengeDialogProps) {
  if (!challenge) return null;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete challenge"
      description={
        challenge.status === "active" || challenge.participantCount > 0
          ? "This challenge is live or has participants, so it will be archived rather than deleted. It stays in the list with the Archived status."
          : "This permanently removes the challenge unless it turns out to have participants, in which case it is archived."
      }
      confirmLabel={challenge.status === "active" || challenge.participantCount > 0 ? "Archive" : "Delete"}
      confirmVariant="destructive"
      isLoading={isLoading}
      onConfirm={onConfirm}
    >
      <p className="font-medium">{challenge.name}</p>
      <p className="text-muted-foreground text-xs">{challenge.slug}</p>
    </ConfirmDialog>
  );
}
