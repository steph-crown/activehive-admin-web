import { apiClient } from "@/lib/api-client";
import type {
  ReviewVerificationPayload,
  TrainerVerification,
} from "../types";

const basePath = "/api/trainer-verification/admin";

export const trainerVerificationApi = {
  // The backend reads an optional status filter from a GET body, which
  // browsers cannot send, so the full list is fetched and filtered client-side.
  getAll: (): Promise<TrainerVerification[]> => apiClient.get(`${basePath}/all`),
  getById: (id: string): Promise<TrainerVerification> =>
    apiClient.get(`${basePath}/${id}`),
  review: (
    id: string,
    payload: ReviewVerificationPayload,
  ): Promise<TrainerVerification> =>
    apiClient.post(`${basePath}/${id}/approve`, payload),
};
