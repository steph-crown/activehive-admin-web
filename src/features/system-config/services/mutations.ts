import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { CreateConfigPayload, UpdateConfigPayload } from "../types";
import { systemConfigApi } from "./api";
import { systemConfigQueryKeys } from "./queries";

const useInvalidateConfigs = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: systemConfigQueryKeys.all });
};

export const useCreateConfigMutation = () => {
  const invalidate = useInvalidateConfigs();
  return useMutation({
    mutationFn: (payload: CreateConfigPayload) =>
      systemConfigApi.createConfig(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateConfigMutation = () => {
  const invalidate = useInvalidateConfigs();
  return useMutation({
    mutationFn: ({
      key,
      payload,
    }: {
      key: string;
      payload: UpdateConfigPayload;
    }) => systemConfigApi.updateConfig(key, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteConfigMutation = () => {
  const invalidate = useInvalidateConfigs();
  return useMutation({
    mutationFn: (key: string) => systemConfigApi.deleteConfig(key),
    onSuccess: invalidate,
  });
};
