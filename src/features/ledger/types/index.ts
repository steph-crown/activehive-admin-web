export type LedgerEntryType = "credit" | "debit";

export type LedgerEntry = {
  id: string;
  entryType: LedgerEntryType;
  transactionType: string;
  /** Decimal columns arrive as strings. */
  amount: string | number;
  balanceBefore: string | number;
  balanceAfter: string | number;
  description: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdAt: string;
};

export type LocationLedger = {
  entries: LedgerEntry[];
  total: number;
  balance: number | string;
  page: number;
  limit: number;
  totalPages: number;
};

export type LedgerParams = {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
};
