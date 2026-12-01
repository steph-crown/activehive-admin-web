export type PlatformTermsType = "general" | "privacy";
export type PlatformTermsStatus = "draft" | "active" | "archived" | "superseded";
export type AcceptanceType = "required" | "optional" | "informational";

export type PlatformTerms = {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  /** The API accepts more types; the admin app only manages these two. */
  type: string;
  version: string;
  status: PlatformTermsStatus;
  acceptanceType: AcceptanceType;
  effectiveDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PlatformTermsPayload = {
  title: string;
  content: string;
  summary?: string;
  type: PlatformTermsType;
  version?: string;
  acceptanceType?: AcceptanceType;
  effectiveDate?: string;
};

export type PlatformTermsFilters = {
  type?: PlatformTermsType;
  status?: PlatformTermsStatus;
};
