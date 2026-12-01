import { apiClient } from "@/lib/api-client";
import type {
  CreateGiftCardPayload,
  GiftCard,
  GiftCardsParams,
  GiftCardsResponse,
} from "../types";

const basePath = "/api/admin/gift-cards";

export const giftCardsApi = {
  list: (params: GiftCardsParams): Promise<GiftCardsResponse> =>
    apiClient.get(basePath, { params }),
  create: (payload: CreateGiftCardPayload): Promise<GiftCard> =>
    apiClient.post(basePath, payload),
  void: (id: string): Promise<GiftCard> => apiClient.post(`${basePath}/${id}/void`),
};
