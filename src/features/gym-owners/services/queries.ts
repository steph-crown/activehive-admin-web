import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { PaginatedResponse } from "@/lib/types";
import { gymOwnersApi, type GymOwnersListParams } from "./api";
import type { GymOwner } from "../types";

export const gymOwnersQueryKeys = {
  all: ["gym-owners"] as const,
  list: () => [...gymOwnersQueryKeys.all, "list"] as const,
};

export const useGymOwnersQuery = (params: GymOwnersListParams) =>
  useQuery<PaginatedResponse<GymOwner>>({
    queryKey: [...gymOwnersQueryKeys.list(), params],
    queryFn: () => gymOwnersApi.getGymOwners(params),
    placeholderData: keepPreviousData,
  });
