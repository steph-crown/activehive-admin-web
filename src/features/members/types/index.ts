import type { User } from "@/features/users/types";

export type MemberDetailMembership = {
  id: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
  price: string | number | null;
  gym: { id: string; name: string } | null;
  plan: { id: string; name: string } | null;
};

export type MemberDetail = Omit<Member, "memberships"> & {
  memberships: MemberDetailMembership[];
};

export type Member = Omit<User, "ownedGyms" | "trainerGyms"> & {
  memberships: Record<string, unknown>[];
};
