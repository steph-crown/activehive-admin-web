import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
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
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
} from "../services";
import {
  NOTIFICATION_CHANNELS,
  TEMPLATE_CATEGORIES,
  type NotificationChannel,
  type NotificationTemplate,
  type TemplateCategory,
} from "../types";

const schema = yup.object({
  name: yup.string().trim().required("Name is required"),
  description: yup.string().default(""),
  channel: yup
    .mixed<NotificationChannel>()
    .oneOf([...NOTIFICATION_CHANNELS])
    .required(),
  category: yup
    .mixed<TemplateCategory>()
    .oneOf([...TEMPLATE_CATEGORIES])
    .required(),
  subject: yup.string().trim().required("Subject is required"),
  body: yup.string().trim().required("Body is required"),
  bodyText: yup.string().default(""),
  pushTitle: yup.string().default(""),
  pushMessage: yup.string().default(""),
  variables: yup.string().default(""),
});

type FormValues = yup.InferType<typeof schema>;

const emptyValues: FormValues = {
  name: "",
  description: "",
  channel: "both",
  category: "general",
  subject: "",
  body: "",
  bodyText: "",
  pushTitle: "",
  pushMessage: "",
  variables: "",
};

const optional = (value: string): string | undefined =>
  value.trim() ? value : undefined;

type TemplateFormDialogProps = {
  readonly template: NotificationTemplate | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

export function TemplateFormDialog({
  template,
  open,
  onOpenChange,
}: TemplateFormDialogProps) {
  const { showSuccess, showError } = useToast();
  const createMutation = useCreateTemplateMutation();
  const updateMutation = useUpdateTemplateMutation();
  const isEdit = template != null;

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      template
        ? {
            name: template.name,
            description: template.description ?? "",
            channel: template.channel,
            category: template.category,
            subject: template.subject,
            body: template.body,
            bodyText: template.bodyText ?? "",
            pushTitle: template.pushTitle ?? "",
            pushMessage: template.pushMessage ?? "",
            variables: (template.variables ?? []).join(", "),
          }
        : emptyValues,
    );
  }, [open, template, form]);

  const onSubmit = async (values: FormValues) => {
    const variables = values.variables
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    const payload = {
      name: values.name,
      description: optional(values.description),
      channel: values.channel,
      category: values.category,
      subject: values.subject,
      body: values.body,
      bodyText: optional(values.bodyText),
      pushTitle: optional(values.pushTitle),
      pushMessage: optional(values.pushMessage),
      variables,
    };
    try {
      if (template) {
        await updateMutation.mutateAsync({ id: template.id, payload });
        showSuccess("Template updated", `${values.name} was saved.`);
      } else {
        await createMutation.mutateAsync(payload);
        showSuccess("Template created", `${values.name} was saved.`);
      }
      onOpenChange(false);
    } catch (error) {
      showError(
        "Could not save template",
        getApiErrorMessage(error, "Please try again."),
      );
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const textField = (
    name: "name" | "description" | "subject" | "pushTitle" | "pushMessage" | "variables",
    label: string,
    placeholder?: string,
  ) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input placeholder={placeholder} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const areaField = (name: "body" | "bodyText", label: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Textarea rows={4} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit template" : "Create system template"}
          </DialogTitle>
          <DialogDescription>
            System templates are available to every gym owner. Use{" "}
            {"{{variableName}}"} placeholders in the subject and body.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {textField("name", "Name")}
            {textField("description", "Description (optional)")}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="channel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Channel</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full capitalize">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {NOTIFICATION_CHANNELS.map((c) => (
                          <SelectItem key={c} value={c} className="capitalize">
                            {c}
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
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full capitalize">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TEMPLATE_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c} className="capitalize">
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {textField("subject", "Subject")}
            {areaField("body", "Body (HTML)")}
            {areaField("bodyText", "Plain text body (optional)")}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {textField("pushTitle", "Push title (optional)")}
              {textField("pushMessage", "Push message (optional)")}
            </div>
            {textField("variables", "Variables (comma separated)", "firstName, gymName")}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                {isEdit ? "Save changes" : "Create template"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
