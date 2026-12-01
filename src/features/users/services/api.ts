import { apiClient } from "@/lib/api-client";
import { fetchAllPages } from "@/lib/fetch-all-pages";
import type { PaginatedResponse } from "@/lib/types";
import type { User } from "../types";

const basePath = "/api/admin/users";

export const usersApi = {
  getUsers: async (): Promise<User[]> => {
    // The API pages its answer; read every page so the filters see all users.
    return fetchAllPages<User>((page) =>
      apiClient.get<PaginatedResponse<User>>(basePath, {
        params: { page, limit: 100 },
      }),
    );
  },
  updateUserRole: async (userId: string, role: string): Promise<void> => {
    await apiClient.patch(`${basePath}/${userId}/role`, { role });
  },
};
