import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { withdrawalsApi } from "./api";
import type { Withdrawal, WithdrawalsParams, WithdrawalsResponse } from "../types";

export const withdrawalsQueryKeys = {
  all: ["withdrawals"] as const,
  list: (params: WithdrawalsParams) => [...withdrawalsQueryKeys.all, "list", params] as const,
  detail: (id: string) => [...withdrawalsQueryKeys.all, "detail", id] as const,
};

export const useWithdrawalsQuery = (params: WithdrawalsParams) =>
  useQuery<WithdrawalsResponse>({
    queryKey: withdrawalsQueryKeys.list(params),
    queryFn: () => withdrawalsApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useWithdrawalQuery = (id: string | null) =>
  useQuery<Withdrawal>({
    queryKey: withdrawalsQueryKeys.detail(id ?? ""),
    queryFn: () => withdrawalsApi.getById(id!),
    enabled: Boolean(id),
  });
