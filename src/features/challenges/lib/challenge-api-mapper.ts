import { isoToDateInput } from "./challenge-form-utils";
import type {
  ApiChallengeWriteBody,
  ChallengeApi,
  CreateChallengePayload,
  PlatformChallenge,
  UpdateChallengePayload,
} from "../types";

function scheduleDurationDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00.000Z`).getTime();
  const end = new Date(`${endDate}T00:00:00.000Z`).getTime();
  // Inclusive of both the first and last day: 1-7 March is 7 days.
  return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
}

function scheduleStartToIso(startDate: string): string {
  return new Date(`${startDate}T00:00:00.000Z`).toISOString();
}

function scheduleEndToIso(endDate: string): string {
  return new Date(`${endDate}T23:59:59.999Z`).toISOString();
}

export function toPlatformChallenge(raw: ChallengeApi): PlatformChallenge {
  const startDate = raw.schedule?.startDate ?? "";
  const endDate = raw.schedule?.endDate ?? startDate;

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description ?? null,
    type: raw.type,
    status: raw.status,
    startDate,
    endDate,
    // Computed from the dates so rows saved with the old exclusive count
    // still show the real number of days.
    durationDays: startDate
      ? scheduleDurationDays(startDate, endDate)
      : (raw.schedule?.durationDays ?? 0),
    startsAt: startDate ? scheduleStartToIso(startDate) : new Date().toISOString(),
    endsAt: endDate ? scheduleEndToIso(endDate) : new Date().toISOString(),
    rewardPoints: raw.rewards?.points ?? 0,
    targetInvites:
      typeof raw.metadata?.targetInvites === "number"
        ? raw.metadata.targetInvites
        : null,
    autoPublish: raw.metadata?.autoPublish === true,
    participantCount: raw.participantCount ?? 0,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

function toApiWriteBody(
  payload: CreateChallengePayload,
  status?: UpdateChallengePayload["status"],
): ApiChallengeWriteBody {
  const startDate = isoToDateInput(payload.startsAt);
  const endDate = isoToDateInput(payload.endsAt);

  return {
    name: payload.name,
    slug: payload.slug,
    type: payload.type,
    description: payload.description ?? "",
    schedule: {
      startDate,
      endDate,
      durationDays: scheduleDurationDays(startDate, endDate),
    },
    // Streak challenges are scored by the streak, not by reward points.
    rewards: payload.type === "streak" ? {} : { points: payload.rewardPoints },
    metadata:
      payload.type === "invites"
        ? { targetInvites: payload.targetInvites ?? 5 }
        : {},
    ...(payload.autoPublish !== undefined
      ? { autoPublish: payload.autoPublish }
      : {}),
    ...(status ? { status } : {}),
  };
}

export function toApiCreateBody(
  payload: CreateChallengePayload,
): ApiChallengeWriteBody {
  return toApiWriteBody(payload);
}

export function toApiUpdateBody(
  payload: UpdateChallengePayload,
): Omit<ApiChallengeWriteBody, "type" | "metadata"> & {
  metadata?: Record<string, unknown>;
} {
  // The type can't change after creation, and edits must not wipe fields the
  // form doesn't show.
  const full = toApiWriteBody(payload, payload.status);
  return {
    name: full.name,
    slug: full.slug,
    description: full.description,
    schedule: full.schedule,
    rewards: full.rewards,
    // Only invites challenges carry editable metadata. The API replaces the
    // whole metadata object, so other types never send it.
    ...(payload.type === "invites" ? { metadata: full.metadata } : {}),
    ...(full.autoPublish !== undefined ? { autoPublish: full.autoPublish } : {}),
    ...(full.status ? { status: full.status } : {}),
  };
}

/** Normalize list items that may arrive flat or partially nested. */
export function normalizeChallengeApi(raw: ChallengeApi): ChallengeApi {
  const schedule = raw.schedule ?? {
    startDate: "",
    endDate: "",
    durationDays: 0,
  };

  return {
    ...raw,
    schedule,
    rewards: raw.rewards ?? { points: 0 },
  };
}