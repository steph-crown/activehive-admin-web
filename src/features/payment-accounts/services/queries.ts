import { useQuery } from "@tanstack/react-query";
import { paymentAccountsApi } from "./api";
import type { PaymentAccount } from "../types";

export const paymentAccountsQueryKeys = {
  all: ["payment-accounts"] as const,
  list: () => [...paymentAccountsQueryKeys.all, "list"] as const,
};

export const usePaymentAccountsQuery = () =>
  useQuery<PaymentAccount[]>({
    queryKey: paymentAccountsQueryKeys.list(),
    queryFn: () => paymentAccountsApi.getAll(),
  });
