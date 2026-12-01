export type ApprovalStatus = "pending" | "under_review" | "approved" | "rejected";

export type ReviewableStep = "documents" | "locations" | "payment_accounts";

export type StepApproval = {
  status: ApprovalStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  comments?: string;
};

export type ProposedLocation = {
  locationName: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  phone?: string;
  email?: string;
  isHeadquarters?: boolean;
};

export type ApplicationPaymentAccount = {
  locationIdentifier?: string;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
};

/** Only the registration-session fields the UI reads (the API also sends secrets that must not be rendered). */
export type ApplicationSession = {
  id: string;
  email?: string;
  gymName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  businessRegistrationNumber?: string | null;
  documents?: {
    companyRegNo?: string;
    rcNumber?: string;
    rcValidation?: { verified: boolean; companyName?: string };
    governmentId?: string;
    addressProof?: string;
    addressProofDate?: string;
    additionalDocuments?: string[];
  } | null;
  paymentAccounts?: ApplicationPaymentAccount[] | null;
  userId?: string | null;
  user?: { id: string; email?: string; firstName?: string; lastName?: string } | null;
};

export type Application = {
  id: string;
  status: ApprovalStatus;
  currentStep?: string | null;
  // The API stores the payment step under "payment_accounts" when reviewed
  // through approve-step, but declares it as "paymentAccounts"; read both.
  stepApprovals?: {
    documents?: StepApproval;
    locations?: StepApproval;
    payment_accounts?: StepApproval;
    paymentAccounts?: StepApproval;
  } | null;
  rejectionReason?: string | null;
  adminComments?: string | null;
  registrationSession?: ApplicationSession | null;
  proposedLocations?: ProposedLocation[];
  createdAt: string;
  updatedAt: string;
};

export type ApplicationStatistics = {
  total: number;
  pending: number;
  underReview: number;
  approved: number;
  rejected: number;
  pendingByDays: Record<string, number>;
};

export type ApplicationsListParams = {
  page?: number;
  limit?: number;
  status?: ApprovalStatus;
};

export type ApproveStepPayload = {
  step: ReviewableStep;
  status: "approved" | "rejected";
  comments?: string;
};

export type FinalizePayload = {
  status: "approved" | "rejected";
  reason?: string;
};
