import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { supportInboxApi } from "./api";
import type { SupportMessage, SupportMessagesParams, SupportMessagesResponse } from "../types";

export const supportInboxQueryKeys = {
  all: ["support-inbox"] as const,
  list: (params: SupportMessagesParams) =>
    [...supportInboxQueryKeys.all, "list", params] as const,
  detail: (id: string) => [...supportInboxQueryKeys.all, "detail", id] as const,
};

export const useSupportMessagesQuery = (params: SupportMessagesParams) =>
  useQuery<SupportMessagesResponse>({
    queryKey: supportInboxQueryKeys.list(params),
    queryFn: () => supportInboxApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useSupportMessageQuery = (id: string | null) =>
  useQuery<SupportMessage>({
    queryKey: supportInboxQueryKeys.detail(id ?? ""),
    queryFn: () => supportInboxApi.getById(id!),
    enabled: Boolean(id),
  });
