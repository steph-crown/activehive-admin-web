export type RecentActivity = {
  id: string;
  action: string;
  target: string;
  admin: string;
  /** ISO 8601 timestamp */
  when: string;
  status: string;
};

export type ChartDataPoint = {
  monthLabel: string;
  count: number;
};

/** New records this calendar month against last month; percent is null when last month had none. */
export type MonthlyChange = {
  thisMonth: number;
  lastMonth: number;
  changePercent: number | null;
};

export type DashboardStats = {
  totalUsers: number;
  totalGymOwners: number;
  totalStaff: number;
  totalMembers: number;
  totalTrainers: number;
  totalGyms: number;
  totalLocations: number;
  totalMemberships: number;
  totalSubscriptions: number;
  activeGyms: number;
  activeSubscriptions: number;
  activeChallengesCount: number;
  monthlyChange?: Partial<Record<string, MonthlyChange>>;
};
