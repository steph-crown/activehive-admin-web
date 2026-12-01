import type { PaginationMeta } from "@/lib/types";

export type SupportMessageStatus = "open" | "in_progress" | "resolved";
export type SupportMessageType = "feedback" | "contact" | "support";

export type SupportMessage = {
  id: string;
  userId: string;
  type: SupportMessageType;
  category: string | null;
  rating: number | null;
  subject: string | null;
  message: string;
  contactEmail: string | null;
  status: SupportMessageStatus;
  readAt: string | null;
  adminReply: string | null;
  repliedById: string | null;
  repliedAt: string | null;
  createdAt: string;
  user?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    role?: string | null;
  } | null;
};

export type SupportMessagesResponse = {
  data: SupportMessage[];
  unreadCount: number;
  pagination: PaginationMeta;
};

export type SupportMessagesParams = {
  page?: number;
  limit?: number;
  status?: SupportMessageStatus;
  type?: SupportMessageType;
  search?: string;
};

export type ReplySupportPayload = {
  reply: string;
  status?: SupportMessageStatus;
};

export type ReplySupportResult = { message: SupportMessage; emailed: boolean };
