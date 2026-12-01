import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";

/**
 * Non-trial subscriptions are stored with trialStartDate === trialEndDate, so
 * trial dates are only meaningful when the end is after the start.
 */
export function hasRealTrial(
  trialStart: string | null | undefined,
  trialEnd: string | null | undefined,
): boolean {
  if (!trialStart || !trialEnd) return false;
  const start = new Date(trialStart).getTime();
  const end = new Date(trialEnd).getTime();
  return Number.isFinite(start) && Number.isFinite(end) && end > start;
}

/** A next-payment date is only an estimate until the subscription is paid for. */
export function showsNextPayment(status: string | null | undefined): boolean {
  const s = status?.trim().toLowerCase();
  return s !== "trial" && s !== "pending";
}

export function formatPlanAmount(
  amount: string | number | null | undefined,
  billingPeriod?: string | null,
): string {
  const money = formatMoneyDisplayAsNgn(amount);
  return billingPeriod && money !== "—" ? `${money} / ${billingPeriod}` : money;
}

/** Case-insensitive match on an explicit list of fields. */
export function matchesText(
  query: string,
  fields: Array<string | null | undefined>,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => f?.toLowerCase().includes(q));
}
