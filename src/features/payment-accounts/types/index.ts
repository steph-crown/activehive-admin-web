export type AccountType = "bank_account" | "mobile_money" | "payment_gateway";

export type PaymentAccountDetails = {
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  routingNumber?: string;
  swiftCode?: string;
  provider?: string;
  phoneNumber?: string;
  gatewayName?: string;
  gatewayAccountId?: string;
  [key: string]: unknown;
};

export type PaymentAccount = {
  id: string;
  name: string;
  accountType: AccountType;
  accountDetails: PaymentAccountDetails;
  isActive: boolean;
  isDefault: boolean;
  notes?: string | null;
  createdAt: string;
  createdBy?: { firstName?: string | null; lastName?: string | null } | null;
};

export type CreatePaymentAccountPayload = {
  name: string;
  accountType: AccountType;
  accountDetails: PaymentAccountDetails;
  isDefault?: boolean;
  notes?: string;
};

export type UpdatePaymentAccountPayload = {
  name?: string;
  accountType?: AccountType;
  /** Merged into the stored details by the API. */
  accountDetails?: PaymentAccountDetails;
  notes?: string;
};
