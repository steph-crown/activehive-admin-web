export const BADGE_TYPES = [
  "achievement",
  "milestone",
  "challenge",
  "attendance",
  "fitness",
  "custom",
] as const;

export type BadgeType = (typeof BADGE_TYPES)[number];

export const BADGE_STATUSES = ["active", "inactive", "archived"] as const;

export type BadgeStatus = (typeof BADGE_STATUSES)[number];

export type BadgeCriteria = {
  type: string;
  value: number;
  description?: string | null;
};

export type PlatformBadge = {
  id: string;
  name: string;
  slug: string;
  type: BadgeType;
  description: string | null;
  iconUrl: string | null;
  criteria: BadgeCriteria | null;
  points: number;
  status: BadgeStatus;
  awardCount: number;
  createdAt: string;
};

export type BadgePayload = {
  name: string;
  slug: string;
  type: BadgeType;
  description?: string;
  iconUrl?: string;
  criteria: { type: string; value: number; description?: string };
  points: number;
  status?: BadgeStatus;
};
