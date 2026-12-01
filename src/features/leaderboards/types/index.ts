export const LEADERBOARD_SCOPES = ["global", "gym", "city", "challenge"] as const;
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
export const LEADERBOARD_STATUSES = ["active", "inactive", "archived"] as const;
export type LeaderboardStatus = (typeof LEADERBOARD_STATUSES)[number];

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
  city?: string | null;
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
  city?: string;
  status?: LeaderboardStatus;
};

export type LeaderboardRankingEntry = {
  rank: number;
  userId: string | null;
  userName: string;
  userPhoto: string | null;
  score: number;
  isCurrentUser: boolean;
};

export type LeaderboardRankings = {
  leaderboard: {
    id: string;
    name: string;
    scope: LeaderboardScope;
    metric: LeaderboardMetric;
    period: LeaderboardPeriod;
    city: string | null;
    /** False when the platform does not record this metric, so nothing can be ranked. */
    supported: boolean;
  };
  entries: LeaderboardRankingEntry[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export const humanize = (value: string): string => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
