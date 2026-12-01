import { useQuery } from "@tanstack/react-query";
import { platformTermsApi } from "./api";
import type { PlatformTerms, PlatformTermsFilters } from "../types";

export const platformTermsQueryKeys = {
  all: ["platform-terms"] as const,
  list: (filters: PlatformTermsFilters) =>
    [...platformTermsQueryKeys.all, "list", filters] as const,
};

export const usePlatformTermsQuery = (filters: PlatformTermsFilters) =>
  useQuery<PlatformTerms[]>({
    queryKey: platformTermsQueryKeys.list(filters),
    queryFn: () => platformTermsApi.list(filters),
  });
