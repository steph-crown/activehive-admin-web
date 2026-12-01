import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { CreateTemplatePayload, UpdateTemplatePayload } from "../types";
import { notificationTemplatesApi } from "./api";
import { notificationQueryKeys } from "./queries";

const useInvalidateTemplates = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: notificationQueryKeys.templates() });
};

export const useCreateTemplateMutation = () => {
  const invalidate = useInvalidateTemplates();
  return useMutation({
    mutationFn: (payload: CreateTemplatePayload) =>
      notificationTemplatesApi.createTemplate(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateTemplateMutation = () => {
  const invalidate = useInvalidateTemplates();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTemplatePayload }) =>
      notificationTemplatesApi.updateTemplate(id, payload),
    onSuccess: invalidate,
  });
};

export const useDeleteTemplateMutation = () => {
  const invalidate = useInvalidateTemplates();
  return useMutation({
    mutationFn: (id: string) => notificationTemplatesApi.deleteTemplate(id),
    onSuccess: invalidate,
  });
};
