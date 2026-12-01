import { apiClient } from "@/lib/api-client";
import { fetchAllPages } from "@/lib/fetch-all-pages";
import type { PaginatedResponse } from "@/lib/types";
import type { Member, MemberDetail } from "../types";

const basePath = "/api/admin/members";

export const membersApi = {
  /** The API wraps the member as `{ message, data }`. */
  getMemberById: async (id: string): Promise<MemberDetail> => {
    const response = await apiClient.get<{ data: MemberDetail }>(
      `${basePath}/${encodeURIComponent(id)}`,
    );
    return response.data;
  },
  getMembers: async (): Promise<Member[]> => {
    return fetchAllPages<Member>((page) =>
      apiClient.get<PaginatedResponse<Member>>(basePath, {
        params: { page, limit: 100 },
      }),
    );
  },
};
