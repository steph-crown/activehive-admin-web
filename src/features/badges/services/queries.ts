import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { PaginatedResponse } from "@/lib/types";
import type { PlatformBadge } from "../types";
import { badgesApi, type BadgesListParams } from "./api";

export const badgesQueryKeys = {
  all: ["badges"] as const,
  list: (params: BadgesListParams) => [...badgesQueryKeys.all, "list", params] as const,
};

export const useBadgesQuery = (params: BadgesListParams) =>
  useQuery<PaginatedResponse<PlatformBadge>>({
    queryKey: badgesQueryKeys.list(params),
    queryFn: () => badgesApi.getBadges(params),
    placeholderData: keepPreviousData,
  });
