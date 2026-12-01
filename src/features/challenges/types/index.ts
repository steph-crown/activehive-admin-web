export type ChallengeType =
  | "streak"
  | "fitness"
  | "weight_loss"
  | "attendance"
  | "steps"
  | "custom"
  | "invites";

export type ChallengeStatus =
  | "draft"
  | "active"
  | "completed"
  | "cancelled"
  | "archived";

export type ChallengeSchedule = {
  startDate: string;
  endDate: string;
  durationDays: number;
};

export type ChallengeRewards = {
  points?: number;
  badge?: string | null;
  description?: string | null;
};

/** Raw challenge entity from the API. */
export type ChallengeApi = {
  id: string;
  name: string;
  slug: string;
  type: ChallengeType;
  description?: string | null;
  status: ChallengeStatus;
  schedule: ChallengeSchedule;
  rewards: ChallengeRewards;
  gymId?: string | null;
  createdBy?: string | null;
  metadata?: Record<string, unknown> | null;
  participantCount?: number | null;
  completionCount?: number | null;
  createdAt?: string;
  updatedAt?: string;
  gym?: unknown | null;
  creator?: unknown | null;
};

export type PlatformChallenge = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  type: ChallengeType;
  status: ChallengeStatus;
  /** API schedule dates (`YYYY-MM-DD`). */
  startDate: string;
  endDate: string;
  durationDays: number;
  /** ISO timestamps derived from schedule — used by forms and edit guards. */
  startsAt: string;
  endsAt: string;
  rewardPoints: number;
  participantCount: number;
  /** Invites needed to complete an invites challenge (metadata.targetInvites). */
  targetInvites: number | null;
  autoPublish: boolean;
  createdAt: string;
};

export type CreateChallengePayload = {
  name: string;
  slug: string;
  description: string | null;
  type: ChallengeType;
  startsAt: string;
  endsAt: string;
  rewardPoints: number;
  /** Only for invites challenges; the API defaults to 5. */
  targetInvites?: number;
  autoPublish?: boolean;
  status?: ChallengeStatus;
};

export type UpdateChallengePayload = CreateChallengePayload & {
  id: string;
  status: ChallengeStatus;
};

export type ApiChallengeWriteBody = {
  name: string;
  slug: string;
  type: ChallengeType;
  description: string;
  schedule: ChallengeSchedule;
  rewards: ChallengeRewards;
  gymId?: string;
  metadata?: Record<string, unknown>;
  status?: ChallengeStatus;
  autoPublish?: boolean;
};

export type ParticipantStatus =
  | "joined"
  | "in_progress"
  | "completed"
  | "withdrawn"
  | "disqualified";

export type ChallengeParticipant = {
  id: string;
  challengeId: string;
  memberId: string;
  status: ParticipantStatus;
  joinedAt: string;
  completedAt: string | null;
  member?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
};
