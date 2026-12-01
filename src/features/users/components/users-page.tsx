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
import { useToast } from "@/hooks/use-toast";
import { ConfirmAdminActionDialog } from "@/features/admins/components/confirm-admin-action-dialog";
import { EditAdminDialog } from "@/features/admins/components/edit-admin-dialog";
import { EditGymOwnerDialog } from "@/features/gym-owners/components/edit-gym-owner-dialog";
import { EditStaffDialog } from "@/features/staff/components/edit-staff-dialog";
import { ConfirmStaffActionDialog } from "@/features/staff/components/confirm-staff-action-dialog";
import { EditTrainerDialog } from "@/features/trainers/components/edit-trainer-dialog";
import { ConfirmTrainerActionDialog } from "@/features/trainers/components/confirm-trainer-action-dialog";
import { roleDisplayMap, type UserRole } from "../types/role";
import { ChangeUserRoleDialog } from "./change-user-role-dialog";
import { ViewUserDialog } from "./view-user-dialog";
import { useUsersQuery } from "../services";
import type { User } from "../types";
import { UsersTable } from "./users-table";

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "admin", label: "Admin" },
  { value: "gym_owner", label: "Gym owner" },
  { value: "member", label: "Member" },
  { value: "trainer", label: "Trainer" },
];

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

export function UsersPage() {
  const { data, isLoading, error, refetch } = useUsersQuery();
  const { showInfo } = useToast();
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [roleUser, setRoleUser] = useState<User | null>(null);

  const handleDeleteUser = (user: User) => {
    if (["admin", "trainer", "staff"].includes(user.role)) {
      setDeleteUser(user);
      return;
    }
    showInfo(
      "Not available",
      `${roleDisplayMap[user.role as UserRole] ?? user.role} accounts cannot be deleted from here.`,
    );
  };

  const closeEdit = (open: boolean) => {
    if (!open) setEditUser(null);
  };
  const closeDelete = (open: boolean) => {
    if (!open) setDeleteUser(null);
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredData = useMemo(() => {
    if (!data) return [];
    return data.filter((row: User) => {
      if (!rowMatchesSearch(row, searchQuery, SEARCH_FIELDS)) return false;
      if (!rowMatchesDateField(row.createdAt, dateFilter)) return false;
      if (roleFilter !== "all") {
        if (row.role?.toLowerCase() !== roleFilter) return false;
      }
      if (statusFilter !== "all") {
        if (row.status?.toLowerCase() !== statusFilter) return false;
      }
      return true;
    });
  }, [data, searchQuery, dateFilter, roleFilter, statusFilter]);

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
                  <h1 className="text-3xl font-bold">Users</h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Search and filter platform user accounts and roles.
                  </p>
                </div>

                <ViewUserDialog
                  user={viewUser}
                  open={viewUser != null}
                  onOpenChange={(open) => !open && setViewUser(null)}
                />
                <ChangeUserRoleDialog
                  user={roleUser}
                  open={roleUser != null}
                  onOpenChange={(open) => !open && setRoleUser(null)}
                />
                <EditAdminDialog
                  admin={editUser?.role === "admin" ? editUser : null}
                  open={editUser?.role === "admin"}
                  onOpenChange={closeEdit}
                />
                <EditTrainerDialog
                  trainer={editUser?.role === "trainer" ? editUser : null}
                  open={editUser?.role === "trainer"}
                  onOpenChange={closeEdit}
                />
                <EditStaffDialog
                  staff={editUser?.role === "staff" ? editUser : null}
                  open={editUser?.role === "staff"}
                  onOpenChange={closeEdit}
                />
                <EditGymOwnerDialog
                  owner={editUser?.role === "gym_owner" ? editUser : null}
                  open={editUser?.role === "gym_owner"}
                  onOpenChange={closeEdit}
                />
                <ConfirmAdminActionDialog
                  admin={deleteUser?.role === "admin" ? deleteUser : null}
                  action="delete"
                  open={deleteUser?.role === "admin"}
                  onOpenChange={closeDelete}
                />
                <ConfirmTrainerActionDialog
                  trainer={deleteUser?.role === "trainer" ? deleteUser : null}
                  action="delete"
                  open={deleteUser?.role === "trainer"}
                  onOpenChange={closeDelete}
                />
                <ConfirmStaffActionDialog
                  staff={deleteUser?.role === "staff" ? deleteUser : null}
                  action="delete"
                  open={deleteUser?.role === "staff"}
                  onOpenChange={closeDelete}
                />

                {isLoading ? (
                  <TableCardSkeleton rows={8} columns={6} />
                
                ) : (
                  <>
                    <TableFilterBar
                      searchValue={searchQuery}
                      onSearchChange={setSearchQuery}
                      searchPlaceholder="Search users..."
                      dateValue={dateFilter}
                      onDateChange={setDateFilter}
                      extraFilters={
                        <>
                          <TableFilterSelect
                            value={roleFilter}
                            onValueChange={setRoleFilter}
                            placeholder="Role"
                            options={ROLE_OPTIONS}
                            aria-label="Filter by role"
                          />
                          <TableFilterSelect
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                            placeholder="Status"
                            options={STATUS_OPTIONS}
                            aria-label="Filter by status"
                          />
                        </>
                      }
                    />
                    {error && !data ? (
                      <QueryError
                        error={error}
                        title="Could not load users"
                        onRetry={() => void refetch()}
                      />
                    ) : (
                      <UsersTable
                        data={filteredData}
                        onViewUser={setViewUser}
                        onEditUser={(user) => {
                          if (user.role === "member") {
                            showInfo(
                              "Not available",
                              "Member accounts cannot be edited from here.",
                            );
                            return;
                          }
                          setEditUser(user);
                        }}
                        onDeleteUser={handleDeleteUser}
                        onChangeRole={setRoleUser}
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
