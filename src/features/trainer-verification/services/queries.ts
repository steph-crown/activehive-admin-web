import { useQuery } from "@tanstack/react-query";
import { trainerVerificationApi } from "./api";
import type { TrainerVerification } from "../types";

export const trainerVerificationQueryKeys = {
  all: ["trainer-verification"] as const,
  list: () => [...trainerVerificationQueryKeys.all, "list"] as const,
};

export const useTrainerVerificationsQuery = () =>
  useQuery<TrainerVerification[]>({
    queryKey: trainerVerificationQueryKeys.list(),
    queryFn: () => trainerVerificationApi.getAll(),
  });
