import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useCreateConfigMutation,
  useUpdateConfigMutation,
} from "../services";
import {
  CONFIG_CATEGORIES,
  configCategoryLabel,
  type ConfigCategory,
  type SystemConfig,
} from "../types";

const schema = yup.object({
  category: yup
    .mixed<ConfigCategory>()
    .oneOf([...CONFIG_CATEGORIES])
    .required("Category is required"),
  key: yup
    .string()
    .trim()
    .required("Key is required")
    .matches(
      /^[a-z0-9][a-z0-9_.-]*$/,
      "Use lowercase letters, numbers, underscores, dots and hyphens",
    ),
  value: yup.string().required("Value is required"),
  description: yup.string().default(""),
});

type FormValues = yup.InferType<typeof schema>;

const emptyValues: FormValues = {
  category: "general",
  key: "",
  value: "",
  description: "",
};

type SystemConfigFormDialogProps = {
  /** The entry being edited, or null to create a new one. */
  readonly config: SystemConfig | null;
  readonly existingKeys: readonly string[];
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

/** Creates or edits a config. Changes go live immediately, so they need a second confirmation. */
export function SystemConfigFormDialog({
  config,
  existingKeys,
  open,
  onOpenChange,
}: SystemConfigFormDialogProps) {
  const { showSuccess, showError } = useToast();
  const createMutation = useCreateConfigMutation();
  const updateMutation = useUpdateConfigMutation();
  const [pending, setPending] = useState<FormValues | null>(null);
  const isEdit = config != null;

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!open) return;
    setPending(null);
    form.reset(
      config
        ? {
            category: config.category,
            key: config.key,
            value: config.value,
            description: config.description ?? "",
          }
        : emptyValues,
    );
  }, [open, config, form]);

  const onSubmit = (values: FormValues) => {
    if (!isEdit && existingKeys.includes(values.key)) {
      form.setError("key", {
        message: "This key already exists. Edit the existing entry instead.",
      });
      return;
    }
    setPending(values);
  };

  const handleConfirm = async () => {
    if (!pending) return;
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          key: pending.key,
          payload: {
            value: pending.value,
            description: pending.description || undefined,
          },
        });
        showSuccess("Configuration updated", `${pending.key} was saved.`);
      } else {
        await createMutation.mutateAsync({
          category: pending.category,
          key: pending.key,
          value: pending.value,
          description: pending.description || undefined,
        });
        showSuccess("Configuration created", `${pending.key} was saved.`);
      }
      setPending(null);
      onOpenChange(false);
    } catch (error) {
      setPending(null);
      showError(
        "Could not save configuration",
        getApiErrorMessage(error, "Please try again."),
      );
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Edit configuration" : "Add configuration"}
            </DialogTitle>
            <DialogDescription>
              System configuration controls live platform behaviour. Changes
              apply immediately to every gym.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="key"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Key</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="cancellation_penalty_percentage"
                        disabled={isEdit}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isEdit}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CONFIG_CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {configCategoryLabel[category]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Value</FormLabel>
                    <FormControl>
                      <Textarea className="font-mono text-sm" rows={4} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Review changes</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={pending != null}
        onOpenChange={(next) => {
          if (!next && !isSaving) setPending(null);
        }}
        title={isEdit ? "Apply this change?" : "Add this configuration?"}
        description="This takes effect on the live platform immediately."
        confirmLabel={isEdit ? "Apply change" : "Add"}
        confirmVariant="destructive"
        isLoading={isSaving}
        onConfirm={handleConfirm}
      >
        {pending ? (
          <div className="space-y-2">
            <p className="font-mono text-sm font-medium">{pending.key}</p>
            {isEdit && config ? (
              <p className="text-muted-foreground font-mono text-xs break-all">
                Current: {config.value}
              </p>
            ) : null}
            <p className="font-mono text-xs break-all">New: {pending.value}</p>
          </div>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
