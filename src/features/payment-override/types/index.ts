export type PaymentStatus =
  | "pending"
  | "completed"
  | "failed"
  | "refunded"
  | "cancelled";

export type OverridePaymentPayload = {
  status: PaymentStatus;
  transactionId?: string;
};

export type OverriddenPayment = {
  id: string;
  status: PaymentStatus;
  amount?: number | string;
  reference?: string;
  transactionId?: string | null;
  paidAt?: string | null;
};
