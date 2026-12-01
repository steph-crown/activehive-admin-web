import { useEffect, useMemo } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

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
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CHALLENGE_STATUSES,
  CREATE_STATUSES,
  CHALLENGE_TYPES,
  challengeStatusLabel,
  createChallengeFormSchema,
  buildEditChallengeFormSchema,
  emptyChallengeFormValues,
  type ChallengeFormValues,
} from "../lib/challenge-form-schema";
import {
  canEditChallenge,
  dateInputToRangeIso,
  minEndDateInput,
  minStartDateInput,
} from "../lib/challenge-form-utils";
import { challengeTypeLabel } from "../lib/challenge-display";
import type { ChallengeStatus, ChallengeType, PlatformChallenge } from "../types";

export type ChallengeFormSubmitValues = {
  name: string;
  description: string | null;
  type: ChallengeType;
  startsAt: string;
  endsAt: string;
  rewardPoints: number;
  targetInvites?: number;
  autoPublish?: boolean;
  status?: ChallengeStatus;
};

type ChallengeFormDialogProps = {
  readonly mode: "create" | "edit";
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly challenge?: PlatformChallenge | null;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (values: ChallengeFormSubmitValues) => void;
};

function toFormValues(challenge: PlatformChallenge): ChallengeFormValues {
  return {
    name: challenge.name,
    description: challenge.description ?? "",
    type: challenge.type,
    status: challenge.status,
    startsAt: challenge.startDate,
    endsAt: challenge.endDate,
    rewardPoints: challenge.rewardPoints,
    targetInvites: challenge.targetInvites ?? 5,
    autoPublish: challenge.autoPublish,
  };
}

export function ChallengeFormDialog({
  mode,
  open,
  onOpenChange,
  challenge,
  isSubmitting = false,
  onSubmit,
}: ChallengeFormDialogProps) {
  const isEdit = mode === "edit";
  const isLockedEdit =
    isEdit && challenge != null && !canEditChallenge(challenge.status);
  const schema = useMemo(
    () =>
      isEdit
        ? buildEditChallengeFormSchema(
            challenge
              ? { startsAt: challenge.startDate, endsAt: challenge.endDate }
              : undefined,
          )
        : createChallengeFormSchema,
    [isEdit, challenge],
  );
  const form = useForm<ChallengeFormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<ChallengeFormValues>,
    defaultValues: emptyChallengeFormValues,
  });
  const startsAtValue = form.watch("startsAt");

  useEffect(() => {
    if (!open) return;
    if (isLockedEdit) {
      onOpenChange(false);
      return;
    }
    if (isEdit && challenge) {
      form.reset(toFormValues(challenge));
      return;
    }
    if (!isEdit) {
      form.reset(emptyChallengeFormValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset when dialog opens or row changes
  }, [open, isEdit, challenge?.id]);

  const handleSubmit = (values: ChallengeFormValues) => {
    if (isLockedEdit) return;
    const range = dateInputToRangeIso(values.startsAt, values.endsAt);
    onSubmit({
      name: values.name,
      description: values.description?.trim() ? values.description : null,
      type: values.type,
      startsAt: range.startsAt,
      endsAt: range.endsAt,
      rewardPoints: values.type === "streak" ? 0 : (values.rewardPoints as number),
      ...(values.type === "invites"
        ? { targetInvites: values.targetInvites as number }
        : {}),
      autoPublish: values.autoPublish ?? false,
      status: values.status!,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl tracking-wide uppercase">
            {isEdit ? "Edit challenge" : "Create challenge"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update schedule, reward, and visibility for this challenge."
              : "Schedule a timed challenge with a reward for members and gyms."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="min-w-0 sm:col-span-2">
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="March movement" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem
                    className="min-w-0"
                  >
                    <FormLabel>Type</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={(value) =>
                          field.onChange(value as ChallengeType)
                        }
                      >
                        <SelectTrigger className="h-10 w-full min-w-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[...new Set([...CHALLENGE_TYPES, field.value])].map((type) => (
                            <SelectItem key={type} value={type}>
                              {challengeTypeLabel[type]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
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
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={(value) =>
                            field.onChange(value as ChallengeStatus)
                          }
                        >
                          <SelectTrigger className="h-10 w-full min-w-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(isEdit ? CHALLENGE_STATUSES : CREATE_STATUSES).map((status) => (
                              <SelectItem key={status} value={status}>
                                {challengeStatusLabel[status]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              {form.watch("type") === "invites" && (
                <FormField
                  control={form.control}
                  name="targetInvites"
                  render={({ field }) => (
                    <FormItem className="min-w-0 sm:col-span-2">
                      <FormLabel>Target invites</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          step={1}
                          {...field}
                          value={field.value ?? ""}
                          onChange={(event) =>
                            field.onChange(
                              event.target.value === ""
                                ? ""
                                : Number(event.target.value),
                            )
                          }
                        />
                      </FormControl>
                      <p className="text-muted-foreground text-xs">
                        Friends a member must invite to complete the challenge.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {form.watch("type") !== "streak" && (
              <FormField
                control={form.control}
                name="rewardPoints"
                render={({ field }) => (
                  <FormItem className="min-w-0 sm:col-span-2">
                    <FormLabel>Reward (points)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step={1}
                        placeholder="0"
                        {...field}
                        value={field.value === "" ? "" : field.value}
                        onChange={(event) =>
                          field.onChange(
                            event.target.value === ""
                              ? ""
                              : Number(event.target.value),
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              )}
              <FormField
                control={form.control}
                name="startsAt"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>Start date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        min={isEdit ? undefined : minStartDateInput()}
                        {...field}
                        onChange={(event) => {
                          field.onChange(event);
                          void form.trigger("endsAt");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endsAt"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel>End date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        min={isEdit ? undefined : minEndDateInput(startsAtValue)}
                        {...field}
                      />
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
                    <Textarea
                      placeholder="What participants need to do to complete the challenge."
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.watch("status") === "draft" && (
              <FormField
                control={form.control}
                name="autoPublish"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value === true}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Publish automatically on the start date
                    </FormLabel>
                  </FormItem>
                )}
              />
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {isEdit ? "Save changes" : "Create challenge"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
