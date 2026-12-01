import type { PaginatedResponse } from "@/lib/types";

export type PaymentStatus =
  | "pending"
  | "completed"
  | "failed"
  | "refunded"
  | "cancelled";

export type OverridePaymentPayload = {
  status: PaymentStatus;
  transactionId?: string;
  /** Required by the API; stored with the change. */
  reason: string;
};

export type OverriddenPayment = {
  id: string;
  status: PaymentStatus;
  amount?: number | string;
  reference?: string;
  transactionId?: string | null;
  paidAt?: string | null;
};

export type AdminPayment = {
  id: string;
  reference: string | null;
  transactionId: string | null;
  amount: number | string;
  status: PaymentStatus;
  paymentType: "subscription" | "membership";
  paymentMethod: string | null;
  paidAt: string | null;
  createdAt: string;
  notes: string | null;
  subscriptionId: string | null;
  membershipId: string | null;
  payer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
  } | null;
  location: { id: string; locationName: string } | null;
  gym: { id: string; name: string } | null;
};

export type AdminPaymentsParams = {
  page?: number;
  limit?: number;
  reference?: string;
  search?: string;
  status?: PaymentStatus;
  paymentType?: "subscription" | "membership";
  dateFrom?: string;
  dateTo?: string;
};

export type AdminPaymentsResponse = PaginatedResponse<AdminPayment>;
