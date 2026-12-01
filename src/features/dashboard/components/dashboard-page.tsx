import { DataTable } from "@/components/data-table/data-table";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { QueryError } from "@/components/molecules/query-error";
import {
  useDashboardDocumentsQuery,
  useDashboardStatsQuery,
} from "../services";
import { AppSidebar } from "./app-sidebar";
import {
  ChartsSkeleton,
  DashboardTableSkeleton,
  SectionCardsSkeleton,
} from "./dashboard-skeleton";
import { MembersChart } from "./members-chart";
import { recentActivitiesColumns } from "./recent-activities-columns";
import { GymsChart } from "./revenue-chart";
import { SectionCards } from "./section-cards";
import { SiteHeader } from "./site-header";

export function DashboardPage() {
  const {
    data,
    isLoading,
    error: activitiesError,
    refetch: refetchActivities,
  } = useDashboardDocumentsQuery();

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useDashboardStatsQuery();

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              {statsLoading ? (
                <>
                  <SectionCardsSkeleton />
                  <div className="px-4 lg:px-6">
                    <ChartsSkeleton />
                  </div>
                  <div className="px-4 lg:px-6">
                    <DashboardTableSkeleton />
                  </div>
                </>
              ) : (
                <>
                  {statsError ? (
                    <div className="px-4 lg:px-6">
                      <QueryError
                        error={statsError}
                        title="Could not load dashboard statistics"
                        onRetry={() => void refetchStats()}
                      />
                    </div>
                  ) : (
                    <SectionCards stats={stats} />
                  )}
                  <div className="px-4 lg:px-6">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      <GymsChart />
                      <MembersChart />
                    </div>
                  </div>
                  <div className="px-4 lg:px-6">
                    <div className="w-full">
                      <div className="flex flex-col gap-6 !rounded-md border border-[#F4F4F4] bg-white p-8">
                        <h2 className="text-grey-900 text-lg font-semibold">
                          Recent activities
                        </h2>
                        {isLoading ? (
                          <DashboardTableSkeleton />
                        ) : activitiesError ? (
                          <QueryError
                            error={activitiesError}
                            title="Could not load recent activities"
                            onRetry={() => void refetchActivities()}
                          />
                        ) : (
                          <DataTable
                            data={data ?? []}
                            columns={recentActivitiesColumns}
                            enableDrag={false}
                            enableSelection={false}
                            getRowId={(row) => row.id}
                            emptyMessage="No recent activities."
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
