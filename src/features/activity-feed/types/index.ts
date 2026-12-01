export const ACTIVITY_PRIORITIES = ["low", "normal", "high", "critical"] as const;
export type ActivityPriority = (typeof ACTIVITY_PRIORITIES)[number];

export type ActivityItem = {
  id: string;
  type: string;
  priority: ActivityPriority;
  title: string;
  description: string | null;
  userId: string | null;
  gymId: string | null;
  ipAddress: string | null;
  createdAt: string;
};

export type AdminActivitiesResponse = {
  activities: ActivityItem[];
  total: number;
  hasMore: boolean;
  summary: {
    totalActivities: number;
    criticalActivities: number;
    highPriorityActivities: number;
    todayActivities: number;
    weeklyActivities: number;
  };
};

export type ActivityParams = {
  limit?: number;
  offset?: number;
  type?: string;
  priority?: ActivityPriority;
  startDate?: string;
  endDate?: string;
};
