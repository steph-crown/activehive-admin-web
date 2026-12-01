export type VerificationStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected";

export type VerificationTrainer = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
};

export type QualificationDocument = {
  url: string;
  fileName: string;
  uploadedAt?: string;
  description?: string;
};

export type GovernmentIdValidation = {
  verified: boolean;
  confidence?: number;
  validatedAt?: string;
  validationMessage?: string;
};

export type TrainerVerification = {
  id: string;
  trainerId: string;
  status: VerificationStatus;
  trainer?: VerificationTrainer | null;
  qualificationDocuments?: QualificationDocument[] | null;
  governmentIdUrl?: string | null;
  governmentIdType?: string | null;
  governmentIdValidation?: GovernmentIdValidation | null;
  reviewedBy?: VerificationTrainer | null;
  reviewedAt?: string | null;
  adminComments?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ReviewVerificationPayload = {
  status: "approved" | "rejected";
  adminComments?: string;
  rejectionReason?: string;
};
