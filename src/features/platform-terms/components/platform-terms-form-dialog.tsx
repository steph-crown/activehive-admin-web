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
  useCreatePlatformTermsMutation,
  useUpdatePlatformTermsMutation,
} from "../services";
import type { AcceptanceType, PlatformTerms, PlatformTermsType } from "../types";

export const TERMS_TYPE_LABELS: Record<string, string> = {
  general: "Terms and conditions",
  privacy: "Privacy policy",
};

const schema = yup.object({
  title: yup.string().trim().required("Title is required").max(255, "At most 255 characters"),
  type: yup.string().oneOf(["general", "privacy"]).required("Type is required"),
  version: yup.string().trim().max(32, "At most 32 characters").default(""),
  acceptanceType: yup
    .string()
    .oneOf(["required", "optional", "informational"])
    .required("Choose an acceptance type"),
  effectiveDate: yup.string().default(""),
  summary: yup.string().trim().default(""),
  content: yup.string().trim().required("Content is required"),
});

type FormValues = yup.InferType<typeof schema>;

const EMPTY: FormValues = {
  title: "",
  type: "general",
  version: "1.0",
  acceptanceType: "required",
  effectiveDate: "",
  summary: "",
  content: "",
};

function toValues(terms: PlatformTerms | null): FormValues {
  if (!terms) return EMPTY;
  return {
    title: terms.title,
    type: terms.type === "privacy" ? "privacy" : "general",
    version: terms.version ?? "",
    acceptanceType: terms.acceptanceType,
    effectiveDate: terms.effectiveDate ? terms.effectiveDate.slice(0, 10) : "",
    summary: terms.summary ?? "",
    content: terms.content,
  };
}

type Props = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** Null creates a new draft; a draft is edited; anything else is read-only. */
  readonly terms: PlatformTerms | null;
};

export function PlatformTermsFormDialog({ open, onOpenChange, terms }: Props) {
  const { showSuccess, showError } = useToast();
  const createMutation = useCreatePlatformTermsMutation();
  const updateMutation = useUpdatePlatformTermsMutation();
  const readOnly = terms !== null && terms.status !== "draft";
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (open) form.reset(toValues(terms));
  }, [open, terms, form]);

  const onSubmit = async (values: FormValues) => {
    const payload = {
      title: values.title,
      type: values.type as PlatformTermsType,
      content: values.content,
      acceptanceType: values.acceptanceType as AcceptanceType,
      ...(values.version ? { version: values.version } : {}),
      ...(values.summary ? { summary: values.summary } : {}),
      ...(values.effectiveDate ? { effectiveDate: values.effectiveDate } : {}),
    };
    try {
      if (terms) {
        await updateMutation.mutateAsync({ id: terms.id, payload });
        showSuccess("Draft updated", "Your changes were saved.");
      } else {
        await createMutation.mutateAsync(payload);
        showSuccess("Draft created", "Publish it when it is ready to go live.");
      }
      onOpenChange(false);
    } catch (error) {
      showError("Could not save", getApiErrorMessage(error, "Please try again."));
    }
  };

  const pending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {!terms ? "New draft" : readOnly ? "View document" : "Edit draft"}
          </DialogTitle>
          <DialogDescription>
            {readOnly
              ? "Only drafts can be edited. Create a new draft and publish it to replace the live document."
              : "Drafts are not visible to users until published."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl><Input {...field} disabled={readOnly} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={readOnly}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="general">Terms and conditions</SelectItem>
                        <SelectItem value="privacy">Privacy policy</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="version"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Version</FormLabel>
                    <FormControl><Input {...field} disabled={readOnly} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="acceptanceType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Acceptance</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={readOnly}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="required">Required</SelectItem>
                        <SelectItem value="optional">Optional</SelectItem>
                        <SelectItem value="informational">Informational</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="effectiveDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Effective date (optional)</FormLabel>
                    <FormControl><Input type="date" {...field} disabled={readOnly} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Summary (optional)</FormLabel>
                  <FormControl><Textarea rows={2} {...field} disabled={readOnly} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content (HTML or plain text)</FormLabel>
                  <FormControl>
                    <Textarea rows={10} className="font-mono text-xs" {...field} disabled={readOnly} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {readOnly ? "Close" : "Cancel"}
              </Button>
              {readOnly ? null : (
                <Button type="submit" loading={pending}>
                  {terms ? "Save draft" : "Create draft"}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
