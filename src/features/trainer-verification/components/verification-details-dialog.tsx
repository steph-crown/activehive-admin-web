import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";
import { getTrainerName, VERIFICATION_STATUS_LABELS } from "../lib/display";
import type { TrainerVerification } from "../types";

type VerificationDetailsDialogProps = {
  verification: TrainerVerification | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function DocLink({ href, label }: Readonly<{ href: string; label: string }>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary text-sm font-medium hover:underline"
    >
      {label}
    </a>
  );
}

export function VerificationDetailsDialog({
  verification,
  open,
  onOpenChange,
}: Readonly<VerificationDetailsDialogProps>) {
  if (!verification) return null;
  const validation = verification.governmentIdValidation;
  const docs = verification.qualificationDocuments ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{getTrainerName(verification)}</DialogTitle>
          <DialogDescription>
            {verification.trainer?.email ?? "No email on record"}
            {verification.trainer?.phoneNumber
              ? ` · ${verification.trainer.phoneNumber}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {VERIFICATION_STATUS_LABELS[verification.status]}
            </Badge>
            <span className="text-muted-foreground">
              Submitted {formatDate(verification.createdAt)}
            </span>
          </div>

          <section className="space-y-1">
            <h3 className="font-semibold">Government ID</h3>
            <p className="text-muted-foreground">
              Type: {verification.governmentIdType ?? "N/A"}
            </p>
            {verification.governmentIdUrl ? (
              <DocLink href={verification.governmentIdUrl} label="Open document" />
            ) : (
              <p className="text-muted-foreground">No document uploaded.</p>
            )}
            {validation ? (
              <p className="text-muted-foreground">
                Automatic check: {validation.verified ? "passed" : "failed"}
                {typeof validation.confidence === "number"
                  ? ` (confidence ${validation.confidence})`
                  : ""}
                {validation.validationMessage
                  ? ` - ${validation.validationMessage}`
                  : ""}
              </p>
            ) : null}
          </section>

          <section className="space-y-1">
            <h3 className="font-semibold">Qualifications ({docs.length})</h3>
            {docs.length === 0 ? (
              <p className="text-muted-foreground">No documents uploaded.</p>
            ) : (
              <ul className="space-y-1">
                {docs.map((doc) => (
                  <li key={doc.url} className="flex flex-col">
                    <DocLink href={doc.url} label={doc.fileName || "Document"} />
                    {doc.description ? (
                      <span className="text-muted-foreground text-xs">
                        {doc.description}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {verification.reviewedAt ? (
            <section className="space-y-1">
              <h3 className="font-semibold">Review</h3>
              <p className="text-muted-foreground">
                Reviewed {formatDate(verification.reviewedAt)}
                {verification.reviewedBy
                  ? ` by ${[verification.reviewedBy.firstName, verification.reviewedBy.lastName].filter(Boolean).join(" ")}`
                  : ""}
              </p>
              {verification.rejectionReason ? (
                <p>Rejection reason: {verification.rejectionReason}</p>
              ) : null}
              {verification.adminComments ? (
                <p>Comments: {verification.adminComments}</p>
              ) : null}
            </section>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
