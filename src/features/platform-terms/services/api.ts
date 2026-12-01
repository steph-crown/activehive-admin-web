import { apiClient } from "@/lib/api-client";
import type {
  PlatformTerms,
  PlatformTermsFilters,
  PlatformTermsPayload,
} from "../types";

const basePath = "/api/admin/platform-terms";

export const platformTermsApi = {
  list: (params: PlatformTermsFilters): Promise<PlatformTerms[]> =>
    apiClient.get(basePath, { params }),
  create: (payload: PlatformTermsPayload): Promise<PlatformTerms> =>
    apiClient.post(basePath, payload),
  update: (id: string, payload: Partial<PlatformTermsPayload>): Promise<PlatformTerms> =>
    apiClient.patch(`${basePath}/${id}`, payload),
  publish: (id: string): Promise<PlatformTerms> =>
    apiClient.post(`${basePath}/${id}/publish`),
  remove: (id: string): Promise<{ message: string }> =>
    apiClient.delete(`${basePath}/${id}`),
};
