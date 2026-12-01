import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  subscriptionsApi,
  type SubscriptionActionInput,
  type CreateSubscriptionPlanPayload,
  type UpdateSubscriptionPlanPayload,
  type RenewSubscriptionPayload,
  type AddPromoCodePayload,
} from "./api";
import {
  adminSubscriptionPlansQueryKeys,
  renewalHistoryQueryKeys,
  subscriptionPlansQueryKeys,
  subscriptionsQueryKeys,
} from "./queries";

type PlanAudience = "gym_owner" | "trainer";

const invalidatePlans = (
  queryClient: ReturnType<typeof useQueryClient>,
  planType: PlanAudience,
) => {
  queryClient.invalidateQueries({
    queryKey: subscriptionPlansQueryKeys.list(planType),
  });
  queryClient.invalidateQueries({
    queryKey: adminSubscriptionPlansQueryKeys.list(planType),
  });
  queryClient.invalidateQueries({
    queryKey: adminSubscriptionPlansQueryKeys.list(),
  });
  queryClient.invalidateQueries({
    queryKey: [...subscriptionPlansQueryKeys.all, "detail"],
  });
};

export const useCreateSubscriptionPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSubscriptionPlanPayload) =>
      subscriptionsApi.createSubscriptionPlan(payload),
    onSuccess: (data) => {
      invalidatePlans(queryClient, data.planType);
    },
  });
};

export const useUpdateSubscriptionPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSubscriptionPlanPayload;
    }) => subscriptionsApi.updateSubscriptionPlan(id, payload),
    onSuccess: (data) => {
      invalidatePlans(queryClient, data.planType);
    },
  });
};

export const useDeleteSubscriptionPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      planType,
    }: {
      id: string;
      planType: PlanAudience;
    }) => {
      await subscriptionsApi.deleteSubscriptionPlan(id);
      return { planType };
    },
    onSuccess: ({ planType }) => {
      invalidatePlans(queryClient, planType);
    },
  });
};

export const useActivateSubscriptionPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      planType,
    }: {
      id: string;
      planType: PlanAudience;
    }) =>
      subscriptionsApi
        .activateSubscriptionPlan(id)
        .then((data) => ({ ...data, planType })),
    onSuccess: ({ planType }) => {
      invalidatePlans(queryClient, planType);
    },
  });
};

export const useDeactivateSubscriptionPlanMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      planType,
    }: {
      id: string;
      planType: PlanAudience;
    }) =>
      subscriptionsApi
        .deactivateSubscriptionPlan(id)
        .then((data) => ({ ...data, planType })),
    onSuccess: ({ planType }) => {
      invalidatePlans(queryClient, planType);
    },
  });
};

export const useRenewSubscriptionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subscriptionId,
      payload,
    }: {
      subscriptionId: string;
      payload?: RenewSubscriptionPayload;
    }) => subscriptionsApi.renewSubscription(subscriptionId, payload),
    onSuccess: () => {
      // The list, stats card, detail page and renewal history all change.
      queryClient.invalidateQueries({ queryKey: subscriptionsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: renewalHistoryQueryKeys.all });
    },
  });
};


export const useAddPromoCodeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      planId,
      payload,
    }: {
      planId: string;
      payload: AddPromoCodePayload;
    }) => subscriptionsApi.addPromoCode(planId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...subscriptionPlansQueryKeys.all, "detail"],
      });
    },
  });
};

export const useRemovePromoCodeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ planId, code }: { planId: string; code: string }) =>
      subscriptionsApi.removePromoCode(planId, code),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...subscriptionPlansQueryKeys.all, "detail"],
      });
    },
  });
};

export const useExtendTrialMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subscriptionId,
      additionalDays,
    }: {
      subscriptionId: string;
      additionalDays: number;
    }) => subscriptionsApi.extendTrial(subscriptionId, additionalDays),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subscriptionsQueryKeys.all });
    },
  });
};

export const useSubscriptionActionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subscriptionId,
      input,
    }: {
      subscriptionId: string;
      input: SubscriptionActionInput;
    }) => subscriptionsApi.runAction(subscriptionId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subscriptionsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["gyms"] });
    },
  });
};

export const useSetAutoRenewMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      subscriptionId,
      autoRenew,
    }: {
      subscriptionId: string;
      autoRenew: boolean;
    }) => subscriptionsApi.setAutoRenew(subscriptionId, autoRenew),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subscriptionsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["gyms"] });
    },
  });
};
