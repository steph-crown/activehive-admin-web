import type { OperatingHours, UserAddress } from "@/features/users/types";

export type GymAddress = UserAddress;

export type GymOwner = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  [key: string]: unknown;
};

export type GymTrainer = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  status: string;
  profileImage: string | null;
  specialties: string[] | null;
  bio: string | null;
  onboardingCompleted: boolean;
};

export type GymMembershipMember = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  [key: string]: unknown;
};

export type GymMembership = {
  id: string;
  memberId: string;
  gymId: string;
  type: string;
  status: string;
  price: string | null;
  startDate: string | null;
  endDate: string | null;
  autoRenew: boolean;
  member: GymMembershipMember | null;
};

export type GymApprovalStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected";

export type Gym = {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  coverImage: string | null;
  address: GymAddress | null;
  phoneNumber: string | null;
  email: string | null;
  website: string | null;
  socialLinks?: {
    instagram?: string | null;
    facebook?: string | null;
    twitterX?: string | null;
  } | null;
  operatingHours: OperatingHours | null;
  amenities: string[] | null;
  facilities: string[] | null;
  ownerId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  owner: GymOwner | null;
  trainers: GymTrainer[];
  approvalStatus?: GymApprovalStatus | null;
  memberCount?: number | null;
  activeMemberCount?: number | null;
  /** Lower-cased plan name from the API, or "" when the gym has no subscription. */
  subscriptionPlan?: string | null;
  /** List endpoint sends a number; detail endpoint sends a formatted string. */
  revenue?: number | string | null;
};

export type GymLocationAddress = Omit<UserAddress, "street"> & { street?: string | null };

export type GymLocation = {
  id: string;
  gymId: string;
  locationName: string;
  address: GymLocationAddress | null;
  phone: string | null;
  email: string | null;
  isHeadquarters: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
};

export type GymSubscription = {
  id: string;
  gymId: string;
  status: string;
  monthlyPrice: string | null;
  trialStartDate: string | null;
  trialEndDate: string | null;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
  nextPaymentDate: string | null;
  isTrial: boolean;
  autoRenew: boolean;
  /** Legacy plan enum (basic, premium, enterprise); may be null. */
  plan?: string | null;
  [key: string]: unknown;
};

export type ProposedLocation = {
  locationName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  email: string;
  isHeadquarters: boolean;
  coverImage: string | null;
};

export type GymDetailResponse = {
  gym: Gym;
  locations: GymLocation[];
  proposedLocations: ProposedLocation[];
  staffMembers: Record<string, unknown>[];
  memberships: GymMembership[];
  subscription: GymSubscription | null;
  memberCount?: number;
  activeMemberCount?: number;
  revenue?: string;
};

export type GymRegistrationStatusOwner = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  status: string;
  isEmailVerified: boolean;
  onboardingCompleted: boolean;
};

export type GymRegistrationStepData = Record<string, unknown>;

export type GymRegistrationStatusRegistration = {
  status: string;
  submittedAt: string | null;
  completedAt: string | null;
  documents: {
    rcNumber?: string | null;
    companyRegNo?: string | null;
    addressProof?: string | null;
    governmentIdType?: string | null;
    governmentId?: string | null;
    rcValidation?: {
      verified?: boolean;
      proofUrl?: string | null;
    } | null;
    addressProofDate?: string | null;
    additionalDocuments?: string[] | null;
    [key: string]: unknown;
  } | null;
  currentStep: string | null;
  stepData: GymRegistrationStepData;
  isApproved: boolean;
  approvalDetails?: {
    id?: string;
    status?: string;
    reviewedBy?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    } | null;
    reviewedAt?: string | null;
  } | null;
  rejectionReason?: string | null;
  adminComments?: string | null;
  canResubmit?: boolean;
  subscriptionStatus: {
    hasSubscription: boolean;
    isExpired: boolean;
    status: string;
    trialEndDate: string | null;
    subscriptionEndDate: string | null;
  } | null;
};

export type GymRegistrationStatusStats = {
  totalMembers: number;
  totalTrainers: number;
  totalLocations: number;
  activeMemberships: number;
  totalClasses?: number;
  checkInsToday?: number;
};

export type GymRegistrationStatusResponse = {
  gym: Gym;
  owner: GymRegistrationStatusOwner;
  registration: GymRegistrationStatusRegistration;
  stats: GymRegistrationStatusStats;
};
