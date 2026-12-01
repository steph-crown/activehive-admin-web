import { apiClient } from "@/lib/api-client";
import type {
  CreateConfigPayload,
  SystemConfig,
  UpdateConfigPayload,
} from "../types";

const basePath = "/api/admin/config";

const configPath = (key: string) => `${basePath}/${encodeURIComponent(key)}`;

export const systemConfigApi = {
  getConfigs: (): Promise<SystemConfig[]> => apiClient.get(basePath),
  createConfig: (payload: CreateConfigPayload): Promise<SystemConfig> =>
    apiClient.post(basePath, payload),
  updateConfig: (
    key: string,
    payload: UpdateConfigPayload,
  ): Promise<SystemConfig> => apiClient.put(configPath(key), payload),
  /** The API soft-deletes: the config is set inactive and drops out of the list. */
  deleteConfig: async (key: string): Promise<void> => {
    await apiClient.delete(configPath(key));
  },
};
