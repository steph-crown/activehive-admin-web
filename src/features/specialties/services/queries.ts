import { useQuery } from "@tanstack/react-query";
import { specialtiesApi } from "./api";
import type { Specialty } from "../types";

export const specialtiesQueryKeys = {
  all: ["specialties"] as const,
  list: () => [...specialtiesQueryKeys.all, "list"] as const,
};

export const useSpecialtiesQuery = () =>
  useQuery<Specialty[]>({
    queryKey: specialtiesQueryKeys.list(),
    queryFn: () => specialtiesApi.getAll(),
  });
