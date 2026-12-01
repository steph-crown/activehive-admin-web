import { apiClient } from "@/lib/api-client";
import type {
  CreateTemplatePayload,
  NotificationHistoryEntry,
  NotificationStatistics,
  NotificationTemplate,
  UpdateTemplatePayload,
} from "../types";

const basePath = "/api/admin/notifications";

export const notificationTemplatesApi = {
  getTemplates: (): Promise<NotificationTemplate[]> =>
    apiClient.get(`${basePath}/templates`),
  createTemplate: (payload: CreateTemplatePayload): Promise<NotificationTemplate> =>
    apiClient.post(`${basePath}/templates`, payload),
  updateTemplate: (
    id: string,
    payload: UpdateTemplatePayload,
  ): Promise<NotificationTemplate> =>
    apiClient.put(`${basePath}/templates/${id}`, payload),
  deleteTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`${basePath}/templates/${id}`);
  },
  getHistory: (limit = 100): Promise<NotificationHistoryEntry[]> =>
    apiClient.get(`${basePath}/history`, { params: { limit } }),
  getStatistics: (): Promise<NotificationStatistics> =>
    apiClient.get(`${basePath}/statistics`),
};
