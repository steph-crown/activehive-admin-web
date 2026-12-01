import { useQuery } from "@tanstack/react-query";

import type {
  NotificationHistoryEntry,
  NotificationStatistics,
  NotificationTemplate,
} from "../types";
import { notificationTemplatesApi } from "./api";

export const notificationQueryKeys = {
  all: ["admin-notifications"] as const,
  templates: () => [...notificationQueryKeys.all, "templates"] as const,
  history: () => [...notificationQueryKeys.all, "history"] as const,
  statistics: () => [...notificationQueryKeys.all, "statistics"] as const,
};

export const useNotificationTemplatesQuery = () =>
  useQuery<NotificationTemplate[]>({
    queryKey: notificationQueryKeys.templates(),
    queryFn: () => notificationTemplatesApi.getTemplates(),
  });

export const useNotificationHistoryQuery = () =>
  useQuery<NotificationHistoryEntry[]>({
    queryKey: notificationQueryKeys.history(),
    queryFn: () => notificationTemplatesApi.getHistory(),
  });

export const useNotificationStatisticsQuery = () =>
  useQuery<NotificationStatistics>({
    queryKey: notificationQueryKeys.statistics(),
    queryFn: () => notificationTemplatesApi.getStatistics(),
  });
