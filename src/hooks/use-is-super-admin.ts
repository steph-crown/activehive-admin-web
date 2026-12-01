import { useProfileQuery } from "@/features/profile/services/queries";
import { useAuthStore } from "@/store/auth.store";

/** True when the signed-in admin is a super admin (profile first, store as fallback). */
export function useIsSuperAdmin(): boolean {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const storeFlag = useAuthStore((state) => state.user?.isSuperAdmin === true);
  const { data: profile } = useProfileQuery(isAuthenticated);
  return profile ? profile.isSuperAdmin === true : storeFlag;
}
