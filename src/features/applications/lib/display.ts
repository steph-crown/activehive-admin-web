import type { Application, ApprovalStatus, ReviewableStep, StepApproval } from "../types";

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  pending: "Pending",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
};

export const STEP_LABELS: Record<ReviewableStep, string> = {
  documents: "Documents",
  locations: "Locations",
  payment_accounts: "Payment accounts",
};

export const REVIEWABLE_STEPS: ReviewableStep[] = [
  "documents",
  "locations",
  "payment_accounts",
];

export function getStepApproval(
  app: Application,
  step: ReviewableStep,
): StepApproval | undefined {
  const s = app.stepApprovals;
  if (!s) return undefined;
  if (step === "payment_accounts") return s.payment_accounts ?? s.paymentAccounts;
  return s[step];
}

export function getApplicantName(app: Application): string {
  const session = app.registrationSession;
  const u = session?.user;
  const name = [u?.firstName ?? session?.firstName, u?.lastName ?? session?.lastName]
    .filter(Boolean)
    .join(" ");
  return name || session?.email || "Unknown applicant";
}
