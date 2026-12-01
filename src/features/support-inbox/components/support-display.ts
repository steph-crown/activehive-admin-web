import type { SupportMessage, SupportMessageStatus, SupportMessageType } from "../types";

export const SUPPORT_STATUS_LABELS: Record<SupportMessageStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
};

export const SUPPORT_TYPE_LABELS: Record<SupportMessageType, string> = {
  feedback: "Feedback",
  contact: "Contact",
  support: "Support",
};

export function senderName(message: SupportMessage): string {
  const name = [message.user?.firstName, message.user?.lastName]
    .filter((p): p is string => Boolean(p))
    .join(" ")
    .trim();
  return name || message.user?.email || message.contactEmail || "Unknown sender";
}
