import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type { GymOwner } from "../types";

const basePath = "/api/admin/gym-owners";

export type ApproveStepPayload = {
  step: string;
  status: "approved" | "rejected";
  comments?: string;
};

export type UpdateGymOwnerPayload = {
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
};

export type GymOwnersListParams = {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
};

export const gymOwnersApi = {
  /** With page/limit the API returns `{ data, pagination }` and applies the filters. */
  getGymOwners: async (
    params: GymOwnersListParams,
  ): Promise<PaginatedResponse<GymOwner>> => {
    return await apiClient.get<PaginatedResponse<GymOwner>>(basePath, { params });
  },
  approveStep: async (
    userId: string,
    payload: ApproveStepPayload,
  ): Promise<unknown> => {
    return await apiClient.post(
      `/api/admin/approvals/user/${userId}/approve-step`,
      payload,
    );
  },
  updateGymOwner: async (
    id: string,
    payload: UpdateGymOwnerPayload,
  ): Promise<GymOwner> => {
    return await apiClient.patch<GymOwner>(`${basePath}/${id}`, payload);
  },
  deactivateGymOwner: async (id: string, reason?: string): Promise<void> => {
    await apiClient.post(`${basePath}/${id}/deactivate`, reason ? { reason } : {});
  },
  activateGymOwner: async (id: string): Promise<void> => {
    await apiClient.post(`${basePath}/${id}/activate`);
  },
};
