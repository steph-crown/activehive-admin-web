export const CONFIG_CATEGORIES = [
  "session_cancellation",
  "payment",
  "notification",
  "general",
] as const;

export type ConfigCategory = (typeof CONFIG_CATEGORIES)[number];

export const configCategoryLabel: Record<ConfigCategory, string> = {
  session_cancellation: "Session cancellation",
  payment: "Payment",
  notification: "Notification",
  general: "General",
};

export type SystemConfig = {
  id: string;
  category: ConfigCategory;
  key: string;
  /** JSON-stringified value or a plain string. */
  value: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateConfigPayload = {
  category: ConfigCategory;
  key: string;
  value: string;
  description?: string;
};

export type UpdateConfigPayload = {
  value?: string;
  description?: string;
};
