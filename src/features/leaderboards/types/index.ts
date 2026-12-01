export const LEADERBOARD_SCOPES = ["global", "gym", "challenge"] as const;
export const LEADERBOARD_METRICS = [
  "points",
  "attendance",
  "check_ins",
  "workouts",
  "steps",
  "custom",
] as const;
export const LEADERBOARD_PERIODS = ["daily", "weekly", "monthly", "all_time"] as const;

export type LeaderboardScope = (typeof LEADERBOARD_SCOPES)[number];
export type LeaderboardMetric = (typeof LEADERBOARD_METRICS)[number];
export type LeaderboardPeriod = (typeof LEADERBOARD_PERIODS)[number];
export type LeaderboardStatus = "active" | "inactive" | "archived";

export type PlatformLeaderboard = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  scope: LeaderboardScope;
  metric: LeaderboardMetric;
  period: LeaderboardPeriod;
  status: LeaderboardStatus;
  gymId: string | null;
  challengeId: string | null;
  participantCount: number;
  createdAt: string;
  updatedAt: string;
};

export type LeaderboardPayload = {
  name: string;
  slug: string;
  scope: LeaderboardScope;
  metric: LeaderboardMetric;
  period: LeaderboardPeriod;
  description?: string;
  gymId?: string;
  challengeId?: string;
};

export const humanize = (value: string): string => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
