import type { PaginatedResponse } from "@/lib/types";

export type WithdrawalStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export type Withdrawal = {
  id: string;
  amount: number;
  status: WithdrawalStatus;
  failureReason: string | null;
  transferReference: string | null;
  notes: string | null;
  createdAt: string;
  processedAt: string | null;
  location: {
    id: string;
    name: string;
    gymId: string;
    gym: { id: string; name: string } | null;
  } | null;
  requestedBy: { id: string; name: string; email: string } | null;
  /** The account number is masked by the API (last four digits only). */
  settlementAccount: {
    bankName: string | null;
    accountName: string | null;
    accountNumber: string | null;
  } | null;
};

export type WithdrawalsParams = {
  page?: number;
  limit?: number;
  status?: WithdrawalStatus;
  dateFrom?: string;
  dateTo?: string;
};

export type WithdrawalsResponse = PaginatedResponse<Withdrawal>;
