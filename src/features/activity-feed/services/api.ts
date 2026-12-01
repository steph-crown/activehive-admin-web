import { apiClient } from "@/lib/api-client";
import type { ActivityParams, AdminActivitiesResponse } from "../types";

export const activityApi = {
  getAdminActivities: (params: ActivityParams = {}): Promise<AdminActivitiesResponse> =>
    apiClient.get("/api/activities/admin", { params }),
};
