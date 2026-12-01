import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { BlockLoader } from "@/components/loader/block-loader";
import { StatusScreen } from "@/components/molecules/status-screen";
import { Button } from "@/components/ui/button";
import { useProfileQuery } from "@/features/profile/services/queries";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useAuthStore } from "@/store/auth.store";

/** Signed-in platform admins only. */
export function RequireAdmin() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const syncUser = useAuthStore((state) => state.syncUser);
  const { data: profile, error, isLoading, refetch } = useProfileQuery(isAuthenticated);

  // The login response does not carry isSuperAdmin, and a reload empties the
  // store user, so mirror the profile into the store.
  useEffect(() => {
    if (!profile) return;
    syncUser({
      id: profile.id,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      role: profile.role,
      status: profile.status,
      isSuperAdmin: profile.isSuperAdmin === true,
    });
  }, [profile, syncUser]);

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  if (isLoading) return <BlockLoader />;
  if (!profile) {
    return (
      <StatusScreen
        title="We couldn't load your account"
        description={getApiErrorMessage(error, "Please try again.")}
      >
        <Button onClick={() => void refetch()}>Try again</Button>
        <Button variant="outline" onClick={logout}>
          Log out
        </Button>
      </StatusScreen>
    );
  }
  if (profile.role !== "admin") {
    return (
      <StatusScreen
        title="This is the ActiveHive admin app"
        description="Your account doesn't have admin access."
      >
        <Button onClick={logout}>Log out</Button>
      </StatusScreen>
    );
  }
  return <Outlet />;
}

/** Login page: a signed-in admin goes straight to the dashboard. */
export function GuestOnly() {
  const isAuthenticated = useAuthStore.getState().isAuthenticated;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
