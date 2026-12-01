export const NOTIFICATION_CHANNELS = ["email", "push", "both"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const TEMPLATE_CATEGORIES = [
  "general",
  "membership",
  "class",
  "payment",
  "promotion",
  "reminder",
  "announcement",
  "other",
] as const;
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export type NotificationTemplate = {
  id: string;
  name: string;
  description: string | null;
  type: "system" | "gym";
  channel: NotificationChannel;
  category: TemplateCategory;
  subject: string;
  body: string;
  bodyText: string | null;
  pushTitle: string | null;
  pushMessage: string | null;
  variables: string[] | null;
  gymId: string | null;
  isActive: boolean;
  isDefault: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateTemplatePayload = {
  name: string;
  description?: string;
  channel: NotificationChannel;
  category: TemplateCategory;
  subject: string;
  body: string;
  bodyText?: string;
  pushTitle?: string;
  pushMessage?: string;
  variables?: string[];
  isActive?: boolean;
};

export type UpdateTemplatePayload = Partial<CreateTemplatePayload>;

export type NotificationHistoryEntry = {
  id: string;
  channel: NotificationChannel;
  subject: string;
  message: string;
  status: string;
  recipientType: string;
  totalRecipients: number;
  successfulSends: number;
  failedSends: number;
  gymId: string | null;
  scheduledFor: string | null;
  sentAt: string | null;
  createdAt: string;
};

export type NotificationStatistics = {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  scheduled: number;
  byChannel: Record<string, number>;
  byRecipientType: Record<string, number>;
};
