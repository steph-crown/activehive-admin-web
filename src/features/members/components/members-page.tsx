import { useMemo, useState } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { QueryError } from "@/components/molecules/query-error";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import {
  rowMatchesDateField,
  rowMatchesSearch,
} from "@/lib/table-filters";
import { useMembersQuery } from "../services";
import type { Member } from "../types";
import { MembersTable } from "./members-table";
import { ViewMemberDialog } from "./view-member-dialog";

const SEARCH_FIELDS = [
  "email",
  "firstName",
  "lastName",
  "phoneNumber",
  "role",
  "status",
] as const;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
];

const VERIFIED_OPTIONS = [
  { value: "all", label: "All members" },
  { value: "verified", label: "Email verified" },
  { value: "unverified", label: "Email not verified" },
];

export function MembersPage() {
  const [viewMember, setViewMember] = useState<Member | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [verifiedFilter, setVerifiedFilter] = useState("all");

  const { data, isLoading, error, refetch } = useMembersQuery();

  const filteredData = useMemo(() => {
    if (!data) return [];
    return data.filter((row) => {
      if (!rowMatchesSearch(row, searchQuery, SEARCH_FIELDS)) return false;
      if (!rowMatchesDateField(row.createdAt, dateFilter)) return false;
      if (statusFilter !== "all") {
        if (row.status?.toLowerCase() !== statusFilter) return false;
      }
      if (verifiedFilter === "verified" && !row.isEmailVerified) return false;
      if (verifiedFilter === "unverified" && row.isEmailVerified) {
        return false;
      }
      return true;
    });
  }, [data, searchQuery, dateFilter, statusFilter, verifiedFilter]);

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="mb-4">
                  <h1 className="text-3xl font-bold">Members</h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Browse member profiles, status, and membership activity.
                  </p>
                </div>

                <ViewMemberDialog
                  member={viewMember}
                  open={viewMember != null}
                  onOpenChange={(open) => !open && setViewMember(null)}
                />

                {isLoading ? (
                  <TableCardSkeleton rows={8} columns={6} />
                
                ) : (
                  <>
                    <TableFilterBar
                      searchValue={searchQuery}
                      onSearchChange={setSearchQuery}
                      searchPlaceholder="Search members..."
                      dateValue={dateFilter}
                      onDateChange={setDateFilter}
                      extraFilters={
                        <>
                          <TableFilterSelect
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                            placeholder="Status"
                            options={STATUS_OPTIONS}
                            aria-label="Filter by status"
                          />
                          <TableFilterSelect
                            value={verifiedFilter}
                            onValueChange={setVerifiedFilter}
                            placeholder="Email"
                            options={VERIFIED_OPTIONS}
                            aria-label="Filter by email verification"
                          />
                        </>
                      }
                    />
                    {error && !data ? (
                      <QueryError
                        error={error}
                        title="Could not load members"
                        onRetry={() => void refetch()}
                      />
                    ) : (
                      <MembersTable
                      data={filteredData}
                      onViewMember={(member) => setViewMember(member)}
                    />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
