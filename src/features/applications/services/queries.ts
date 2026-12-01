import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { applicationsApi } from "./api";
import type { PaginatedResponse } from "@/lib/types";
import type {
  Application,
  ApplicationsListParams,
  ApplicationStatistics,
} from "../types";

export const applicationsQueryKeys = {
  all: ["applications"] as const,
  list: () => [...applicationsQueryKeys.all, "list"] as const,
  stats: () => [...applicationsQueryKeys.all, "stats"] as const,
  detail: (id: string) => [...applicationsQueryKeys.all, "detail", id] as const,
  byUser: (userId: string) => [...applicationsQueryKeys.all, "user", userId] as const,
};

export const useApplicationsQuery = (params: ApplicationsListParams = {}) =>
  useQuery<PaginatedResponse<Application>>({
    queryKey: [...applicationsQueryKeys.list(), params],
    queryFn: () => applicationsApi.getAll(params),
    placeholderData: keepPreviousData,
  });

export const useApplicationStatisticsQuery = () =>
  useQuery<ApplicationStatistics>({
    queryKey: applicationsQueryKeys.stats(),
    queryFn: () => applicationsApi.getStatistics(),
  });

export const useApplicationQuery = (id: string | null) =>
  useQuery<Application>({
    queryKey: applicationsQueryKeys.detail(id ?? ""),
    queryFn: () => applicationsApi.getById(id!),
    enabled: Boolean(id),
  });

export const useApplicationByUserQuery = (userId: string | null) =>
  useQuery<Application>({
    queryKey: applicationsQueryKeys.byUser(userId ?? ""),
    queryFn: () => applicationsApi.getByUserId(userId!),
    enabled: Boolean(userId),
  });
