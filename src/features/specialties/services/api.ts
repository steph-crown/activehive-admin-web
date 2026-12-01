import { apiClient } from "@/lib/api-client";
import type { Specialty, SpecialtyPayload } from "../types";

const basePath = "/api/admin/specialties";

export const specialtiesApi = {
  getAll: (): Promise<Specialty[]> =>
    apiClient.get(basePath, { params: { includeInactive: "true" } }),
  create: (payload: SpecialtyPayload): Promise<Specialty> =>
    apiClient.post(basePath, payload),
  update: (id: string, payload: SpecialtyPayload): Promise<Specialty> =>
    apiClient.put(`${basePath}/${id}`, payload),
  remove: (id: string): Promise<{ message: string }> =>
    apiClient.delete(`${basePath}/${id}`),
};
