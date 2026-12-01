import { formatNgn } from "@/lib/format-ngn";
import type { SettlementStatus } from "../types";

export const SETTLEMENT_STATUS_LABELS: Record<SettlementStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  partially_completed: "Partially completed",
  cancelled: "Cancelled",
};

export function formatAmount(value: number | string | null | undefined): string {
  const n = Number(value);
  return Number.isFinite(n) ? formatNgn(n, { decimals: true }) : "N/A";
}

/** Start of the chosen day (local) as ISO; end of the day when `endOfDay`. */
export function dayToIso(day: string, endOfDay: boolean): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = endOfDay
    ? new Date(y, m - 1, d, 23, 59, 59, 999)
    : new Date(y, m - 1, d, 0, 0, 0, 0);
  return date.toISOString();
}
