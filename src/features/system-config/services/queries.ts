import { useQuery } from "@tanstack/react-query";

import type { SystemConfig } from "../types";
import { systemConfigApi } from "./api";

export const systemConfigQueryKeys = {
  all: ["system-config"] as const,
  list: () => [...systemConfigQueryKeys.all, "list"] as const,
};

export const useSystemConfigsQuery = () =>
  useQuery<SystemConfig[]>({
    queryKey: systemConfigQueryKeys.list(),
    queryFn: () => systemConfigApi.getConfigs(),
  });
