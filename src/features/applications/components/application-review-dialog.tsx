import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { QueryError } from "@/components/molecules/query-error";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatDate } from "@/lib/utils";
import {
  APPROVAL_STATUS_LABELS,
  getApplicantName,
  getStepApproval,
  REVIEWABLE_STEPS,
  STEP_LABELS,
} from "../lib/display";
import {
  useApplicationQuery,
  useApproveApplicationStepMutation,
  useFinalizeApplicationMutation,
} from "../services";
import type { Application, ReviewableStep } from "../types";

type Action =
  | { kind: "step"; step: ReviewableStep; status: "approved" | "rejected" }
  | { kind: "finalize"; status: "approved" | "rejected" };

type ApplicationReviewDialogProps = {
  /** Full application when already loaded (e.g. looked up by user). */
  application: Application | null | undefined;
  applicationId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function DocLink({ href, label }: Readonly<{ href: string; label: string }>) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
      {label}
    </a>
  );
}

export function ApplicationReviewDialog({
  application,
  applicationId,
  open,
  onOpenChange,
}: Readonly<ApplicationReviewDialogProps>) {
  const { showSuccess, showError } = useToast();
  const detail = useApplicationQuery(application ? null : applicationId);
  const app = application ?? detail.data;
  const approveStep = useApproveApplicationStepMutation();
  const finalize = useFinalizeApplicationMutation();
  const [action, setAction] = useState<Action | null>(null);
  const [note, setNote] = useState("");

  const isPending = approveStep.isPending || finalize.isPending;
  const isReject = action?.status === "rejected";
  const noteRequired = action?.kind === "finalize" && isReject;
  const isClosed = app?.status === "approved" || app?.status === "rejected";

  const start = (next: Action) => {
    setNote("");
    setAction(next);
  };

  const submit = async () => {
    if (!app || !action) return;
    const trimmed = note.trim();
    if (noteRequired && !trimmed) {
      showError("Reason required", "Enter a rejection reason; the applicant is emailed it.");
      return;
    }
    try {
      if (action.kind === "step") {
        await approveStep.mutateAsync({
          id: app.id,
          payload: {
            step: action.step,
            status: action.status,
            ...(trimmed ? { comments: trimmed } : {}),
          },
        });
        showSuccess("Step updated", `${STEP_LABELS[action.step]} marked ${action.status}.`);
      } else {
        await finalize.mutateAsync({
          id: app.id,
          payload: { status: action.status, ...(trimmed ? { reason: trimmed } : {}) },
        });
        showSuccess(
          action.status === "approved" ? "Application approved" : "Application rejected",
          action.status === "approved"
            ? "The owner account is activated and the applicant is emailed."
            : "The applicant has been emailed the reason.",
        );
      }
      setAction(null);
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not save the review."));
    }
  };

  const session = app?.registrationSession;
  const docs = session?.documents;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setAction(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>{app ? getApplicantName(app) : "Application"}</DialogTitle>
          <DialogDescription>
            {session?.gymName ? `${session.gymName} · ` : ""}
            {session?.user?.email ?? session?.email ?? ""}
          </DialogDescription>
        </DialogHeader>

        {!app && detail.error ? (
          <QueryError error={detail.error} title="Could not load application" onRetry={() => void detail.refetch()} />
        ) : null}
        {!app && !detail.error ? (
          <p className="text-muted-foreground text-sm">Loading application...</p>
        ) : null}

        {app ? (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{APPROVAL_STATUS_LABELS[app.status]}</Badge>
              <span className="text-muted-foreground">Submitted {formatDate(app.createdAt)}</span>
            </div>
            {app.rejectionReason ? (
              <p className="text-destructive">Rejection reason: {app.rejectionReason}</p>
            ) : null}

            <section className="space-y-1">
              <h3 className="font-semibold">Business and documents</h3>
              <p className="text-muted-foreground">
                RC number: {docs?.rcNumber ?? docs?.companyRegNo ?? session?.businessRegistrationNumber ?? "N/A"}
                {docs?.rcValidation
                  ? ` (${docs.rcValidation.verified ? "verified" : "not verified"}${docs.rcValidation.companyName ? `: ${docs.rcValidation.companyName}` : ""})`
                  : ""}
              </p>
              <div className="flex flex-col gap-0.5">
                {docs?.governmentId ? <DocLink href={docs.governmentId} label="Government ID" /> : null}
                {docs?.addressProof ? <DocLink href={docs.addressProof} label="Proof of address" /> : null}
                {(docs?.additionalDocuments ?? []).map((url, i) => (
                  <DocLink key={url} href={url} label={`Additional document ${i + 1}`} />
                ))}
              </div>
            </section>

            <section className="space-y-1">
              <h3 className="font-semibold">Proposed locations ({app.proposedLocations?.length ?? 0})</h3>
              <ul className="text-muted-foreground list-disc pl-5">
                {(app.proposedLocations ?? []).map((loc) => (
                  <li key={`${loc.locationName}-${loc.address ?? ""}`}>
                    {loc.locationName}
                    {loc.isHeadquarters ? " (HQ)" : ""}
                    {[loc.address, loc.city, loc.state].filter(Boolean).length
                      ? `: ${[loc.address, loc.city, loc.state].filter(Boolean).join(", ")}`
                      : ""}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-1">
              <h3 className="font-semibold">Payment accounts ({session?.paymentAccounts?.length ?? 0})</h3>
              <ul className="text-muted-foreground list-disc pl-5">
                {(session?.paymentAccounts ?? []).map((acc) => (
                  <li key={`${acc.accountNumber ?? ""}-${acc.locationIdentifier ?? ""}`}>
                    {[acc.accountName, acc.bankName, acc.accountNumber].filter(Boolean).join(" · ")}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-semibold">Step reviews</h3>
              {REVIEWABLE_STEPS.map((step) => {
                const review = getStepApproval(app, step);
                return (
                  <div key={step} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2">
                    <div>
                      <div className="font-medium">{STEP_LABELS[step]}</div>
                      <div className="text-muted-foreground text-xs">
                        {review ? APPROVAL_STATUS_LABELS[review.status] : "Not reviewed"}
                        {review?.comments ? ` - ${review.comments}` : ""}
                      </div>
                    </div>
                    {!isClosed ? (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => start({ kind: "step", step, status: "approved" })}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => start({ kind: "step", step, status: "rejected" })}>
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </section>

            {action ? (
              <section className="space-y-2 rounded-md border p-3">
                <h3 className="font-semibold">
                  {action.kind === "step"
                    ? `${action.status === "approved" ? "Approve" : "Reject"} ${STEP_LABELS[action.step].toLowerCase()}`
                    : action.status === "approved"
                      ? "Approve application"
                      : "Reject application"}
                </h3>
                <p className="text-muted-foreground text-xs">
                  {action.kind === "finalize" && action.status === "approved"
                    ? "Final approval activates the gym owner account and gym, creates the locations and emails the applicant."
                    : action.kind === "finalize"
                      ? "The applicant is emailed this reason."
                      : "Approving the last step finalises the application automatically."}
                </p>
                <Textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={noteRequired ? "Rejection reason (required)" : "Comments (optional)"}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setAction(null)} disabled={isPending}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant={isReject ? "destructive" : "default"}
                    loading={isPending}
                    onClick={() => void submit()}
                  >
                    Confirm
                  </Button>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {app && !isClosed ? (
          <DialogFooter>
            <Button variant="outline" onClick={() => start({ kind: "finalize", status: "rejected" })}>
              Reject application
            </Button>
            <Button onClick={() => start({ kind: "finalize", status: "approved" })}>
              Approve application
            </Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
