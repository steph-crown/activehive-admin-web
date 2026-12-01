import type { User } from "@/features/users/types";

export type Admin = User & {
  /** Super admins may delete, deactivate and re-credential other admins. */
  isSuperAdmin?: boolean;
};
