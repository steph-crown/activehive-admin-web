import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { LedgerParams, LocationLedger } from "../types";
import { ledgerApi } from "./api";

export const ledgerQueryKeys = {
  all: ["ledger"] as const,
  location: (locationId: string, params: LedgerParams) =>
    [...ledgerQueryKeys.all, locationId, params] as const,
};

export const useLocationLedgerQuery = (
  locationId: string | undefined,
  params: LedgerParams,
) =>
  useQuery<LocationLedger>({
    queryKey: ledgerQueryKeys.location(locationId ?? "", params),
    queryFn: () => ledgerApi.getLocationLedger(locationId!, params),
    enabled: Boolean(locationId),
    placeholderData: keepPreviousData,
  });
