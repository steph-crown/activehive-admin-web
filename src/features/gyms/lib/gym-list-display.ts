import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";

import type {
  Gym,
  GymRegistrationStatusRegistration,
  GymSubscription,
} from "../types";

const NO_PLAN_LABEL = "No plan";

/** Capitalises the plan name the API returns, or "No plan" when there is none. */
export function formatPlanLabel(plan: string | null | undefined): string {
  const trimmed = plan?.trim();
  if (!trimmed) return NO_PLAN_LABEL;
  return trimmed
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Plan shown for a gym on the detail page. The detail endpoint returns the
 * subscription row, whose `plan` is the legacy enum (basic, premium,
 * enterprise); `status` (trial, active, ...) is not a plan name.
 */
export function planLabelFromSubscription(
  subscription: Pick<GymSubscription, "plan" | "isTrial"> | null,
  fallbackPlan?: string | null,
): string {
  if (!subscription) return formatPlanLabel(fallbackPlan);
  const label = formatPlanLabel(subscription.plan ?? fallbackPlan);
  if (subscription.isTrial) {
    return label === NO_PLAN_LABEL ? "Trial" : `${label} (trial)`;
  }
  return label;
}

/** Row shape for the gyms list table. Values come straight from the API. */
export type GymListRow = Gym & {
  displayMemberTotal: number | null;
  displayMemberActive: number | null;
  displayPlanLabel: string;
  displayRevenue: string;
};

export function toGymListRow(gym: Gym): GymListRow {
  return {
    ...gym,
    displayMemberTotal:
      typeof gym.memberCount === "number" ? gym.memberCount : null,
    displayMemberActive:
      typeof gym.activeMemberCount === "number" ? gym.activeMemberCount : null,
    displayPlanLabel: formatPlanLabel(gym.subscriptionPlan),
    displayRevenue: formatMoneyDisplayAsNgn(gym.revenue),
  };
}

const FINALIZABLE_APPROVAL_STATUSES = ["pending", "under_review"];

/**
 * Returns the id of the latest approval when it can still be finalized, using
 * `registration.approvalDetails` (the stepData copy goes stale on resubmission).
 */
export function getFinalizableApprovalId(
  registration: GymRegistrationStatusRegistration | null | undefined,
): string | null {
  const details = registration?.approvalDetails;
  if (!registration || registration.isApproved || !details?.id) return null;
  if (!FINALIZABLE_APPROVAL_STATUSES.includes(details.status ?? "")) return null;
  return details.id;
}
