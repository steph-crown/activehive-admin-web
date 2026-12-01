import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BADGE_STATUSES,
  BADGE_TYPES,
  type BadgePayload,
  type BadgeStatus,
  type BadgeType,
  type PlatformBadge,
} from "../types";

const badgeSchema = yup.object({
  name: yup.string().trim().required("Name is required"),
  slug: yup
    .string()
    .required("Slug is required")
    .matches(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens only",
    ),
  type: yup.mixed<BadgeType>().oneOf([...BADGE_TYPES]).required(),
  status: yup.mixed<BadgeStatus>().oneOf([...BADGE_STATUSES]).required(),
  description: yup.string().default(""),
  iconUrl: yup
    .string()
    .trim()
    .default("")
    .test("url", "Enter a valid URL", (v) => !v || /^https?:\/\/\S+$/.test(v)),
  criteriaType: yup.string().trim().required("Criteria type is required"),
  criteriaValue: yup
    .number()
    .typeError("Enter a number")
    .required("Criteria value is required")
    .min(1, "Must be at least 1"),
  criteriaDescription: yup.string().default(""),
  points: yup
    .number()
    .typeError("Points must be a number")
    .required("Points is required")
    .min(0, "Points cannot be negative"),
});

type FormValues = yup.InferType<typeof badgeSchema>;

const defaultValues: FormValues = {
  name: "",
  slug: "",
  type: "milestone",
  status: "active",
  description: "",
  iconUrl: "",
  criteriaType: "attendance",
  criteriaValue: 10,
  criteriaDescription: "",
  points: 0,
};

type CreateBadgeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** When set, the dialog edits this badge instead of creating one. */
  readonly badge?: PlatformBadge | null;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (payload: BadgePayload) => void;
};

function slugifyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CreateBadgeDialog({
  open,
  onOpenChange,
  badge,
  isSubmitting = false,
  onSubmit,
}: CreateBadgeDialogProps) {
  const isEdit = badge != null;
  const form = useForm<FormValues>({
    resolver: yupResolver(badgeSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      badge
        ? {
            name: badge.name,
            slug: badge.slug,
            type: badge.type,
            status: badge.status,
            description: badge.description ?? "",
            iconUrl: badge.iconUrl ?? "",
            criteriaType: badge.criteria?.type ?? "attendance",
            criteriaValue: badge.criteria?.value ?? 1,
            criteriaDescription: badge.criteria?.description ?? "",
            points: badge.points,
          }
        : defaultValues,
    );
  }, [open, badge, form]);

  const submit = (values: FormValues) => {
    onSubmit({
      name: values.name,
      slug: values.slug,
      type: values.type,
      status: values.status,
      description: values.description.trim() || undefined,
      iconUrl: values.iconUrl.trim() || undefined,
      criteria: {
        type: values.criteriaType,
        value: values.criteriaValue,
        description: values.criteriaDescription.trim() || undefined,
      },
      points: values.points,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl tracking-wide uppercase">
            {isEdit ? "Edit badge" : "Create badge"}
          </DialogTitle>
          <DialogDescription>
            Define a platform badge members can earn.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="min-w-0 sm:col-span-2">
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Early Bird"
                        {...field}
                        onBlur={(e) => {
                          field.onBlur();
                          if (!isEdit && !form.getValues("slug").trim()) {
                            form.setValue("slug", slugifyName(e.target.value), {
                              shouldValidate: true,
                            });
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem className="min-w-0 sm:col-span-2">
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="early-bird" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-10 w-full min-w-0 capitalize">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BADGE_TYPES.map((t) => (
                          <SelectItem key={t} value={t} className="capitalize">
                            {t}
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
                name="status"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-10 w-full min-w-0 capitalize">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BADGE_STATUSES.map((t) => (
                          <SelectItem key={t} value={t} className="capitalize">
                            {t}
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
                name="points"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Points</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} step={1} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="criteriaType"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Criteria type</FormLabel>
                    <FormControl>
                      <Input placeholder="attendance" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="criteriaValue"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Required value</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="What members do to earn this badge." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="criteriaDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Criteria note (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Attend 10 classes" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="iconUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon URL (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {isEdit ? "Save changes" : "Create badge"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
