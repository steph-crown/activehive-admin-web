import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type { Admin } from "../types";

export type CreateAdminFormData = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
};

export type UpdateAdminPayload = {
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  password?: string;
};

export type AdminsListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
};

export const adminsApi = {
  getAdmins: async (
    params: AdminsListParams = {},
  ): Promise<PaginatedResponse<Admin>> => {
    return await apiClient.get<PaginatedResponse<Admin>>("/api/admin/users", {
      params: { role: "admin", ...params },
    });
  },
  /** The secret is typed by the person creating the admin; it is never bundled. */
  createAdmin: async (
    payload: CreateAdminFormData & { secretKey: string },
  ): Promise<Admin> => {
    return await apiClient.post<Admin>("/api/admin/create", payload);
  },
  updateAdmin: async (
    id: string,
    payload: UpdateAdminPayload,
  ): Promise<Admin> => {
    return await apiClient.patch<Admin>(`/api/admin/admins/${id}`, payload);
  },
  deleteAdmin: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/admin/admins/${id}`);
  },
  setSuperAdmin: async (id: string, isSuperAdmin: boolean): Promise<void> => {
    await apiClient.patch(`/api/admin/admins/${id}/super-admin`, { isSuperAdmin });
  },
  deactivateAdmin: async (id: string): Promise<void> => {
    await apiClient.post(`/api/admin/admins/${id}/deactivate`);
  },
  activateAdmin: async (id: string): Promise<void> => {
    await apiClient.post(`/api/admin/admins/${id}/activate`);
  },
};
