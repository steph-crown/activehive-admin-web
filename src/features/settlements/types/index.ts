export type SettlementStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "partially_completed"
  | "cancelled";

export type SettlementType = "automatic" | "manual" | "on_demand";

export type SettlementBankAccount = {
  accountNumber?: string;
  accountName?: string;
  bankName?: string;
  [key: string]: unknown;
};

export type Settlement = {
  id: string;
  settlementReference: string;
  locationId: string;
  location?: { id: string; locationName?: string | null } | null;
  settlementType: SettlementType;
  status: SettlementStatus;
  // numeric columns may arrive as strings
  grossAmount: number | string;
  platformFee: number | string;
  processingFee: number | string;
  netAmount: number | string;
  periodStart: string;
  periodEnd: string;
  settlementDate?: string | null;
  transactionCount: number;
  bankAccount?: SettlementBankAccount | null;
  transferReference?: string | null;
  failureReason?: string | null;
  notes?: string | null;
  createdAt: string;
};

export type SettlementsListParams = {
  page?: number;
  limit?: number;
  locationId?: string;
  status?: SettlementStatus;
};

export type CreateSettlementPayload = {
  locationId: string;
  periodStart: string;
  periodEnd: string;
  settlementType?: SettlementType;
};
