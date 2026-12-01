import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { gymsApi } from "./api";
import type {
  GymActivityRow,
  GymMemberRow,
  GymPageParams,
  GymTrainerRow,
  GymsListParams,
  GymsListResponse,
} from "./api";
import type { PaginatedResponse } from "@/lib/types";
import type {
  GymDetailResponse,
  GymRegistrationStatusResponse,
} from "../types";

export const gymsQueryKeys = {
  all: ["gyms"] as const,
  list: () => [...gymsQueryKeys.all, "list"] as const,
  detail: (id: string) => [...gymsQueryKeys.all, "detail", id] as const,
  registrationStatus: (id: string) =>
    [...gymsQueryKeys.all, "registration-status", id] as const,
};

export const useGymsQuery = (params: GymsListParams = {}) =>
  useQuery<GymsListResponse>({
    queryKey: [...gymsQueryKeys.list(), params],
    queryFn: () => gymsApi.getGyms(params),
    placeholderData: keepPreviousData,
  });

export const useGymMembersQuery = (
  id: string,
  params: GymPageParams,
  enabled = true,
) =>
  useQuery<PaginatedResponse<GymMemberRow>>({
    queryKey: [...gymsQueryKeys.all, "members", id, params],
    queryFn: () => gymsApi.getGymMembers(id, params),
    enabled: Boolean(id) && enabled,
    placeholderData: keepPreviousData,
  });

export const useGymTrainersQuery = (
  id: string,
  params: GymPageParams,
  enabled = true,
) =>
  useQuery<PaginatedResponse<GymTrainerRow>>({
    queryKey: [...gymsQueryKeys.all, "trainers", id, params],
    queryFn: () => gymsApi.getGymTrainers(id, params),
    enabled: Boolean(id) && enabled,
    placeholderData: keepPreviousData,
  });

export const useGymActivityQuery = (
  id: string,
  params: GymPageParams,
  enabled = true,
) =>
  useQuery<PaginatedResponse<GymActivityRow>>({
    queryKey: [...gymsQueryKeys.all, "activity", id, params],
    queryFn: () => gymsApi.getGymActivity(id, params),
    enabled: Boolean(id) && enabled,
    placeholderData: keepPreviousData,
  });

export const useGymByIdQuery = (id: string | undefined, enabled = true) =>
  useQuery<GymDetailResponse>({
    queryKey: gymsQueryKeys.detail(id ?? ""),
    queryFn: () => gymsApi.getGymById(id!),
    enabled: Boolean(id) && enabled,
  });

export const useGymRegistrationStatusQuery = (
  id: string | undefined,
  enabled = true,
) =>
  useQuery<GymRegistrationStatusResponse>({
    queryKey: gymsQueryKeys.registrationStatus(id ?? ""),
    queryFn: () => gymsApi.getGymRegistrationStatus(id!),
    enabled: Boolean(id) && enabled,
  });
