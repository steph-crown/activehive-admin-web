import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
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
import {
  humanize,
  LEADERBOARD_METRICS,
  LEADERBOARD_PERIODS,
  LEADERBOARD_SCOPES,
  LEADERBOARD_STATUSES,
  type LeaderboardMetric,
  type LeaderboardPayload,
  type LeaderboardPeriod,
  type LeaderboardScope,
  type LeaderboardStatus,
  type PlatformLeaderboard,
} from "../types";

const schema = yup.object({
  name: yup.string().trim().required("Name is required"),
  slug: yup
    .string()
    .required("Slug is required")
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  scope: yup.mixed<LeaderboardScope>().oneOf([...LEADERBOARD_SCOPES]).required(),
  metric: yup.mixed<LeaderboardMetric>().oneOf([...LEADERBOARD_METRICS]).required(),
  period: yup.mixed<LeaderboardPeriod>().oneOf([...LEADERBOARD_PERIODS]).required(),
  status: yup.mixed<LeaderboardStatus>().oneOf([...LEADERBOARD_STATUSES]).required(),
  city: yup.string().trim().default("").when("scope", {
    is: "city",
    then: (s) => s.required("City is required for city leaderboards"),
  }),
  description: yup.string().default(""),
  gymId: yup.string().trim().default("").when("scope", {
    is: "gym",
    then: (s) => s.required("Gym ID is required for gym leaderboards"),
  }),
  challengeId: yup.string().trim().default("").when("scope", {
    is: "challenge",
    then: (s) => s.required("Challenge ID is required for challenge leaderboards"),
  }),
});

type FormValues = yup.InferType<typeof schema>;

const defaults: FormValues = {
  name: "",
  slug: "",
  scope: "global",
  metric: "points",
  period: "weekly",
  status: "active",
  city: "",
  description: "",
  gymId: "",
  challengeId: "",
};

type LeaderboardFormDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly leaderboard: PlatformLeaderboard | null;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (payload: LeaderboardPayload) => void;
};

function EnumSelect<T extends string>({
  value,
  onChange,
  options,
}: {
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly options: readonly T[];
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <FormControl>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {humanize(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function LeaderboardFormDialog({
  open,
  onOpenChange,
  leaderboard,
  isSubmitting = false,
  onSubmit,
}: LeaderboardFormDialogProps) {
  const isEdit = leaderboard != null;
  const form = useForm<FormValues>({ resolver: yupResolver(schema), defaultValues: defaults });
  const scope = useWatch({ control: form.control, name: "scope" });

  useEffect(() => {
    if (!open) return;
    form.reset(
      leaderboard
        ? {
            name: leaderboard.name,
            slug: leaderboard.slug,
            scope: leaderboard.scope,
            metric: leaderboard.metric,
            period: leaderboard.period,
            status: leaderboard.status,
            city: leaderboard.city ?? "",
            description: leaderboard.description ?? "",
            gymId: leaderboard.gymId ?? "",
            challengeId: leaderboard.challengeId ?? "",
          }
        : defaults,
    );
  }, [open, leaderboard, form]);

  const submit = (values: FormValues) => {
    onSubmit({
      name: values.name,
      slug: values.slug,
      scope: values.scope,
      metric: values.metric,
      period: values.period,
      status: values.status,
      city: values.scope === "city" ? values.city : undefined,
      description: values.description.trim() || undefined,
      gymId: values.scope === "gym" ? values.gymId : undefined,
      challengeId: values.scope === "challenge" ? values.challengeId : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit leaderboard" : "Create leaderboard"}</DialogTitle>
          <DialogDescription>
            Leaderboards rank participants by a metric over a scoring window.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="weekly-points" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="scope"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Scope</FormLabel>
                    <EnumSelect value={field.value} onChange={field.onChange} options={LEADERBOARD_SCOPES} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="metric"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Metric</FormLabel>
                    <EnumSelect value={field.value} onChange={field.onChange} options={LEADERBOARD_METRICS} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="period"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period</FormLabel>
                    <EnumSelect value={field.value} onChange={field.onChange} options={LEADERBOARD_PERIODS} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <EnumSelect value={field.value} onChange={field.onChange} options={LEADERBOARD_STATUSES} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              {scope === "city" && (
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="Lagos" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {scope === "gym" && (
                <FormField
                  control={form.control}
                  name="gymId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gym ID</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {scope === "challenge" && (
                <FormField
                  control={form.control}
                  name="challengeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Challenge ID</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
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
                {isEdit ? "Save changes" : "Create leaderboard"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
