export type ReconciliationStatus =
  | "pending"
  | "in_progress"
  | "matched"
  | "discrepancy"
  | "resolved"
  | "failed";

export type Reconciliation = {
  id: string;
  reconciliationReference: string;
  locationId?: string | null;
  reconciliationType: string;
  source: string;
  status: ReconciliationStatus;
  periodStart: string;
  periodEnd: string;
  totalSystemTransactions?: number | string | null;
  totalGatewayTransactions?: number | string | null;
  matchedTransactions?: number | string | null;
  unmatchedSystemTransactions?: number | string | null;
  unmatchedGatewayTransactions?: number | string | null;
  discrepancyAmount?: number | string | null;
  createdAt: string;
};

export type ReconciliationsListParams = {
  page?: number;
  limit?: number;
  locationId?: string;
  status?: ReconciliationStatus;
};

export type CreateReconciliationPayload = {
  periodStart: string;
  periodEnd: string;
  locationId?: string;
  reconciliationType?: "daily" | "weekly" | "monthly" | "on_demand";
};

export type MissingLedgerPayment = {
  paymentId: string;
  reference?: string;
  [key: string]: unknown;
};

export type BalanceDrift = {
  locationId: string;
  actualAvailableBalance: number;
  expectedAvailableBalance: number;
  [key: string]: unknown;
};

export type IntegrityReport = {
  checkedAt: string;
  lookbackDays: number;
  tolerance: number;
  paymentsChecked: number;
  paymentsMissingLedgerEntries: MissingLedgerPayment[];
  balanceDrifts: BalanceDrift[];
  reconciliationId: string | null;
};
