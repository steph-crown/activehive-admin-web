import { apiClient } from "@/lib/api-client";
import { fetchAllPages } from "@/lib/fetch-all-pages";
import type { PaginatedResponse } from "@/lib/types";
import type { Member } from "../types";

const basePath = "/api/admin/members";

export const membersApi = {
  getMembers: async (): Promise<Member[]> => {
    return fetchAllPages<Member>((page) =>
      apiClient.get<PaginatedResponse<Member>>(basePath, {
        params: { page, limit: 100 },
      }),
    );
  },
};
