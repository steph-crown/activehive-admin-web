import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type {
  Application,
  ApplicationsListParams,
  ApplicationStatistics,
  ApproveStepPayload,
  FinalizePayload,
} from "../types";

const basePath = "/api/admin/approvals";

type ListResponse = {
  data: Application[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const applicationsApi = {
  getAll: async (
    params: ApplicationsListParams = {},
  ): Promise<PaginatedResponse<Application>> => {
    const res = await apiClient.get<ListResponse>(`${basePath}/all`, { params });
    return {
      data: res.data,
      pagination: {
        page: res.page,
        limit: res.limit,
        total: res.total,
        totalPages: res.totalPages,
      },
    };
  },
  getStatistics: (): Promise<ApplicationStatistics> =>
    apiClient.get(`${basePath}/statistics`),
  getById: (id: string): Promise<Application> => apiClient.get(`${basePath}/${id}`),
  getByUserId: (userId: string): Promise<Application> =>
    apiClient.get(`${basePath}/user/${userId}`),
  approveStep: (id: string, payload: ApproveStepPayload): Promise<Application> =>
    apiClient.post(`${basePath}/${id}/approve-step`, payload),
  finalize: (id: string, payload: FinalizePayload): Promise<Application> =>
    apiClient.post(`${basePath}/${id}/finalize`, payload),
};
