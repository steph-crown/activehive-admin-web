import type { PaginatedResponse } from "@/lib/types";

export type GiftCardStatus = "pending_payment" | "active" | "redeemed" | "cancelled";

export type GiftCard = {
  id: string;
  purchaserId: string;
  recipientEmail: string;
  locationId: string | null;
  amount: number | string;
  duration: string;
  message: string | null;
  code: string;
  paymentReference: string;
  status: GiftCardStatus;
  redeemedByUserId: string | null;
  paidAt: string | null;
  redeemedAt: string | null;
  createdAt: string;
};

export type GiftCardsParams = {
  page?: number;
  limit?: number;
  status?: GiftCardStatus;
  search?: string;
};

export type CreateGiftCardPayload = {
  recipientEmail: string;
  amount: number;
  duration: string;
  locationId?: string;
  message?: string;
};

export type GiftCardsResponse = PaginatedResponse<GiftCard>;
