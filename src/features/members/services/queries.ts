import { useQuery } from "@tanstack/react-query";
import { membersApi } from "./api";
import type { Member, MemberDetail } from "../types";

export const membersQueryKeys = {
  all: ["members"] as const,
  list: () => [...membersQueryKeys.all, "list"] as const,
  detail: (id: string) => [...membersQueryKeys.all, "detail", id] as const,
};

export const useMembersQuery = () =>
  useQuery<Member[]>({
    queryKey: membersQueryKeys.list(),
    queryFn: () => membersApi.getMembers(),
  });

export const useMemberDetailQuery = (id: string | undefined) =>
  useQuery<MemberDetail>({
    queryKey: membersQueryKeys.detail(id ?? ""),
    queryFn: () => membersApi.getMemberById(id!),
    enabled: Boolean(id),
  });
