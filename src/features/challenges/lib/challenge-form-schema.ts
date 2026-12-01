import * as yup from "yup";

import { isTodayOrFutureDateInput } from "./challenge-form-utils";
import type { ChallengeStatus, ChallengeType } from "../types";

/** The API only accepts streak and invites challenges. */
export const CHALLENGE_TYPES: ChallengeType[] = ["streak", "invites"];

/** Older types may still exist on saved rows; they can be shown but not chosen. */
export const KNOWN_CHALLENGE_TYPES: ChallengeType[] = [
  "streak",
  "fitness",
  "weight_loss",
  "attendance",
  "steps",
  "custom",
  "invites",
];

export const CHALLENGE_STATUSES: ChallengeStatus[] = [
  "draft",
  "active",
  "completed",
  "cancelled",
  "archived",
];

/** A new challenge starts as a draft or goes live straight away. */
export const CREATE_STATUSES: ChallengeStatus[] = ["draft", "active"];

export const challengeStatusLabel: Record<ChallengeStatus, string> = {
  draft: "Draft",
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};

type OriginalDates = { startsAt: string; endsAt: string } | undefined;

/**
 * A new date must be today or later. A date that is already saved on the
 * challenge may stay as it is, so a running challenge can still be edited.
 */
function buildDateFields(original: OriginalDates) {
  return {
    startsAt: yup
      .string()
      .required("Start date is required")
      .test("not-past", "Start date cannot be in the past", (value) =>
        value
          ? value === original?.startsAt || isTodayOrFutureDateInput(value)
          : false,
      ),
    endsAt: yup
      .string()
      .required("End date is required")
      .test("not-past", "End date cannot be in the past", (value) =>
        value
          ? value === original?.endsAt || isTodayOrFutureDateInput(value)
          : false,
      )
      .test(
        "after-start",
        "End date must be after start date",
        function (endsAt) {
          const { startsAt } = this.parent as { startsAt?: string };
          if (!startsAt || !endsAt) return true;
          return endsAt > startsAt;
        },
      ),
  };
}

function buildSharedFields(original: OriginalDates) {
  return {
    name: yup.string().trim().required("Name is required"),
    description: yup.string().nullable(),
    type: yup
      .mixed<ChallengeType>()
      .oneOf(KNOWN_CHALLENGE_TYPES)
      .required("Type is required"),
    ...buildDateFields(original),
    targetInvites: yup
      .number()
      .transform((value, originalValue) =>
        originalValue === "" ? undefined : value,
      )
      .typeError("Enter a number")
      .when("type", {
        is: "invites",
        then: (schema) =>
          schema
            .required("Target invites is required")
            .integer("Whole numbers only")
            .min(1, "At least 1"),
        otherwise: (schema) => schema.notRequired(),
      }),
    autoPublish: yup.boolean().default(false),
    rewardPoints: yup
      .number()
      .transform((value, originalValue) =>
        originalValue === "" ? undefined : value,
      )
      .typeError("Reward must be a number")
      // A streak's score is the streak itself, so it carries no reward points.
      .when("type", {
        is: "streak",
        then: (schema) => schema.notRequired(),
        otherwise: (schema) =>
          schema
            .required("Reward is required")
            .min(0, "Reward cannot be negative"),
      }),
  };
}

export const createChallengeFormSchema = yup.object({
  ...buildSharedFields(undefined),
  status: yup
    .mixed<ChallengeStatus>()
    .oneOf(CREATE_STATUSES)
    .required("Status is required"),
});

export function buildEditChallengeFormSchema(original: OriginalDates) {
  return yup.object({
    ...buildSharedFields(original),
    status: yup
      .mixed<ChallengeStatus>()
      .oneOf(CHALLENGE_STATUSES)
      .required("Status is required"),
  });
}

export type ChallengeFormValues = {
  name: string;
  description: string | null | undefined;
  type: ChallengeType;
  startsAt: string;
  endsAt: string;
  rewardPoints: number | "";
  targetInvites?: number | "";
  autoPublish?: boolean;
  status?: ChallengeStatus;
};

export const emptyChallengeFormValues: ChallengeFormValues = {
  name: "",
  description: "",
  type: "streak",
  startsAt: "",
  endsAt: "",
  rewardPoints: "",
  targetInvites: 5,
  autoPublish: false,
  status: "draft",
};
