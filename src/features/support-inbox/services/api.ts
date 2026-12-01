import { apiClient } from "@/lib/api-client";
import type {
  ReplySupportPayload,
  ReplySupportResult,
  SupportMessage,
  SupportMessageStatus,
  SupportMessagesParams,
  SupportMessagesResponse,
} from "../types";

const basePath = "/api/admin/support-messages";

export const supportInboxApi = {
  list: (params: SupportMessagesParams): Promise<SupportMessagesResponse> =>
    apiClient.get(basePath, { params }),
  /** Opening a message marks it as read on the server. */
  getById: (id: string): Promise<SupportMessage> => apiClient.get(`${basePath}/${id}`),
  setStatus: (id: string, status: SupportMessageStatus): Promise<SupportMessage> =>
    apiClient.patch(`${basePath}/${id}/status`, { status }),
  reply: (id: string, payload: ReplySupportPayload): Promise<ReplySupportResult> =>
    apiClient.post(`${basePath}/${id}/reply`, payload),
};
