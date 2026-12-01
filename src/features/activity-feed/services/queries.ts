import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { ActivityParams, AdminActivitiesResponse } from "../types";
import { activityApi } from "./api";

export const activityQueryKeys = {
  all: ["admin-activity"] as const,
  list: (params: ActivityParams) => [...activityQueryKeys.all, params] as const,
};

export const useAdminActivitiesQuery = (params: ActivityParams) =>
  useQuery<AdminActivitiesResponse>({
    queryKey: activityQueryKeys.list(params),
    queryFn: () => activityApi.getAdminActivities(params),
    placeholderData: keepPreviousData,
  });
