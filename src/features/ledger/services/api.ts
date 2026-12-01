import { apiClient } from "@/lib/api-client";
import type {
  LedgerAdjustmentPayload,
  LedgerEntry,
  LedgerParams,
  LocationLedger,
} from "../types";

export const ledgerApi = {
  getLocationLedger: (
    locationId: string,
    params: LedgerParams = {},
  ): Promise<LocationLedger> =>
    apiClient.get(`/api/finance/ledger/locations/${locationId}`, { params }),
  createAdjustment: (payload: LedgerAdjustmentPayload): Promise<LedgerEntry> =>
    apiClient.post("/api/finance/ledger/adjustments", payload),
};
