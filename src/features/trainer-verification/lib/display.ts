import type { TrainerVerification, VerificationStatus } from "../types";

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: "Pending",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
};

export function getTrainerName(v: TrainerVerification): string {
  const name = [v.trainer?.firstName, v.trainer?.lastName]
    .filter(Boolean)
    .join(" ");
  return name || "Unknown trainer";
}
