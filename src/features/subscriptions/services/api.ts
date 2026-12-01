import { apiClient } from "@/lib/api-client";
import type { PaginatedResponse } from "@/lib/types";
import type { BillingPeriod } from "../constants";
import type { Subscription, SubscriptionDetail, SubscriptionPlan, SubscriptionRenewalHistory } from "../types";

const subscriptionsBasePath = "/api/admin/subscriptions";
const adminPlansBasePath = "/api/admin/subscription-plans";

export type CreateSubscriptionPlanPayload = {
  name: string;
  description: string | null;
  planType: "gym_owner" | "trainer";
  price: number;
  billingPeriod: BillingPeriod;
  features: string[];
  featureFlags?: string[];
  maxStaff?: number | null;
  maxLocations?: number | null;
  maxClassesPerMonth?: number | null;
  trialDays: number | null;
  hasTrial: boolean;
  isActive: boolean;
  isDefault: boolean;
  isPopular: boolean;
  sortOrder: number | null;
};

export type UpdateSubscriptionPlanPayload =
  Partial<CreateSubscriptionPlanPayload>;

export type AddPromoCodePayload = {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  validFrom: string;
  validUntil: string;
  maxUses?: number;
  isActive?: boolean;
};

export type RenewSubscriptionPayload = {
  planId?: string;
  promoCode?: string | null;
};

export type RenewSubscriptionResult = {
  message: string;
  data: {
    id: string;
    status: string;
    subscriptionStartDate: string | null;
    subscriptionEndDate: string | null;
    nextPaymentDate: string | null;
    autoRenew: boolean;
    paymentUrl: string | null;
    reference: string | null;
    platformPlan: {
      id: string;
      name: string;
      price: string;
      billingPeriod: string;
    } | null;
  };
};

export type SubscriptionsListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  subscriberType?: "gym_owner" | "trainer";
  dateFrom?: string;
  dateTo?: string;
};

export type SubscriptionActionInput =
  | { action: "cancel"; reason?: string; immediate?: boolean }
  | { action: "suspend"; reason: string }
  | { action: "reactivate"; endDate?: string; note?: string }
  | { action: "activate"; paymentReference: string; note?: string }
  | { action: "comp"; days: number; reason: string }
  | { action: "change-plan"; platformPlanId: string; note?: string };

export type SubscriptionStats = {
  total: number;
  active: number;
  cancelled: number;
  trialOrExpired: number;
  byStatus: Record<string, number>;
};

export type PlanFeatureOption = {
  value: string;
  label: string;
};

export const subscriptionsApi = {
  getStats: async (): Promise<SubscriptionStats> =>
    apiClient.get<SubscriptionStats>(`${adminPlansBasePath}/stats`),

  getFeatureFlags: async (): Promise<PlanFeatureOption[]> =>
    apiClient.get<PlanFeatureOption[]>(`${adminPlansBasePath}/feature-flags`),
  getSubscriptions: async (
    params: SubscriptionsListParams = {},
  ): Promise<PaginatedResponse<Subscription>> => {
    return await apiClient.get<PaginatedResponse<Subscription>>(
      subscriptionsBasePath,
      { params },
    );
  },
  renewSubscription: async (
    id: string,
    payload?: RenewSubscriptionPayload,
  ): Promise<RenewSubscriptionResult> => {
    return await apiClient.post<RenewSubscriptionResult>(
      `${subscriptionsBasePath}/${id}/renew`,
      payload ?? {},
    );
  },
  createSubscriptionPlan: async (
    payload: CreateSubscriptionPlanPayload,
  ): Promise<SubscriptionPlan> => {
    return await apiClient.post<SubscriptionPlan>(adminPlansBasePath, payload);
  },
  getSubscriptionPlanById: async (id: string): Promise<SubscriptionPlan> => {
    return await apiClient.get<SubscriptionPlan>(`${adminPlansBasePath}/${id}`);
  },
  updateSubscriptionPlan: async (
    id: string,
    payload: UpdateSubscriptionPlanPayload,
  ): Promise<SubscriptionPlan> => {
    return await apiClient.put<SubscriptionPlan>(
      `${adminPlansBasePath}/${id}`,
      payload,
    );
  },
  deleteSubscriptionPlan: async (id: string): Promise<void> => {
    await apiClient.delete(`${adminPlansBasePath}/${id}`);
  },
  activateSubscriptionPlan: async (id: string): Promise<SubscriptionPlan> => {
    return await apiClient.patch<SubscriptionPlan>(
      `${adminPlansBasePath}/plans/${id}/activate`,
    );
  },
  deactivateSubscriptionPlan: async (id: string): Promise<SubscriptionPlan> => {
    return await apiClient.patch<SubscriptionPlan>(
      `${adminPlansBasePath}/plans/${id}/deactivate`,
    );
  },

  /** Admin-only: returns ALL plans (active and inactive) for the given type. */
  getAllPlansAdmin: async (
    planType?: "gym_owner" | "trainer",
  ): Promise<SubscriptionPlan[]> => {
    return await apiClient.get<SubscriptionPlan[]>(adminPlansBasePath, {
      params: planType ? { planType } : undefined,
    });
  },

  addPromoCode: async (
    planId: string,
    payload: AddPromoCodePayload,
  ): Promise<SubscriptionPlan> =>
    apiClient.post<SubscriptionPlan>(
      `${adminPlansBasePath}/plans/${planId}/promo-codes`,
      payload,
    ),
  removePromoCode: async (
    planId: string,
    code: string,
  ): Promise<SubscriptionPlan> =>
    apiClient.delete<SubscriptionPlan>(
      `${adminPlansBasePath}/plans/${planId}/promo-codes/${encodeURIComponent(code)}`,
    ),
  extendTrial: async (
    subscriptionId: string,
    additionalDays: number,
  ): Promise<void> => {
    await apiClient.post(
      `${adminPlansBasePath}/subscriptions/${subscriptionId}/extend-trial`,
      { additionalDays },
    );
  },

  runAction: async (
    id: string,
    { action, ...body }: SubscriptionActionInput,
  ): Promise<Subscription> =>
    apiClient.post<Subscription>(`${subscriptionsBasePath}/${id}/${action}`, body),

  setAutoRenew: async (id: string, autoRenew: boolean): Promise<Subscription> =>
    apiClient.patch<Subscription>(`${subscriptionsBasePath}/${id}/auto-renew`, {
      autoRenew,
    }),

  getSubscriptionById: async (id: string): Promise<SubscriptionDetail> =>
    apiClient.get<SubscriptionDetail>(`${subscriptionsBasePath}/${id}`),

  getRenewalHistory: async (
    subscriptionId: string,
  ): Promise<SubscriptionRenewalHistory[]> => {
    return await apiClient.get<SubscriptionRenewalHistory[]>(
      `${adminPlansBasePath}/subscriptions/${subscriptionId}/renewal-history`,
    );
  },
};
