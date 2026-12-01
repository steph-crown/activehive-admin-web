import { apiClient } from "@/lib/api-client";
import type { LedgerParams, LocationLedger } from "../types";

export const ledgerApi = {
  getLocationLedger: (
    locationId: string,
    params: LedgerParams = {},
  ): Promise<LocationLedger> =>
    apiClient.get(`/api/finance/ledger/locations/${locationId}`, { params }),
};
