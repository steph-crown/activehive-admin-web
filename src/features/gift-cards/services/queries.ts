import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { giftCardsApi } from "./api";
import type { GiftCardsParams, GiftCardsResponse } from "../types";

export const giftCardsQueryKeys = {
  all: ["gift-cards"] as const,
  list: (params: GiftCardsParams) => [...giftCardsQueryKeys.all, "list", params] as const,
};

export const useGiftCardsQuery = (params: GiftCardsParams) =>
  useQuery<GiftCardsResponse>({
    queryKey: giftCardsQueryKeys.list(params),
    queryFn: () => giftCardsApi.list(params),
    placeholderData: keepPreviousData,
  });
