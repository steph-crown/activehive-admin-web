import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse, SortOrder } from "@/lib/types";
import type {
  Gym,
  GymDetailResponse,
  GymRegistrationStatusResponse,
} from "../types";

const basePath = "/api/admin/gyms";

export type GymsListParams = {
  page?: number;
  limit?: number;
  sort?: string;
  order?: SortOrder;
  search?: string;
  approvalStatus?: string;
  isActive?: boolean;
  subscriptionPlan?: string;
};

export type GymMemberRow = {
  id: string;
  name: string;
  email: string;
  status: string;
  joinDate: string;
  lastCheckIn: string | null;
};

export type GymActivityRow = {
  id: string;
  action: string;
  target: string;
  actor: string;
  when: string;
};

export type GymPageParams = { page?: number; limit?: number };

export type UpdateGymPayload = {
  name?: string;
  description?: string;
  phoneNumber?: string;
  email?: string;
  website?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
  };
};

export const gymsApi = {
  updateGym: async (id: string, payload: UpdateGymPayload): Promise<void> => {
    await apiClient.patch(`${basePath}/${id}`, payload);
  },
  getGymMembers: async (
    id: string,
    params: GymPageParams = {},
  ): Promise<PaginatedResponse<GymMemberRow>> => {
    return await apiClient.get<PaginatedResponse<GymMemberRow>>(
      `${basePath}/${id}/members`,
      { params },
    );
  },
  getGymActivity: async (
    id: string,
    params: GymPageParams = {},
  ): Promise<PaginatedResponse<GymActivityRow>> => {
    return await apiClient.get<PaginatedResponse<GymActivityRow>>(
      `${basePath}/${id}/activity`,
      { params },
    );
  },
  getGyms: async (params: GymsListParams = {}): Promise<PaginatedResponse<Gym>> => {
    return await apiClient.get<PaginatedResponse<Gym>>(basePath, { params });
  },
  getGymById: async (id: string): Promise<GymDetailResponse> => {
    return await apiClient.get<GymDetailResponse>(`${basePath}/${id}`);
  },
  deactivateGym: async (id: string): Promise<void> => {
    await apiClient.post(`${basePath}/${id}/deactivate`);
  },
  activateGym: async (id: string): Promise<void> => {
    await apiClient.post(`${basePath}/${id}/activate`);
  },
  getGymRegistrationStatus: async (
    id: string,
  ): Promise<GymRegistrationStatusResponse> => {
    return await apiClient.get<GymRegistrationStatusResponse>(
      `/api/gym/${id}/registration-status`,
    );
  },
  finalizeGymApplication: async (
    approvalId: string,
    payload: { status: "approved" | "rejected"; reason?: string },
  ): Promise<void> => {
    await apiClient.post(
      `/api/admin/approvals/${approvalId}/finalize`,
      payload,
    );
  },
};
