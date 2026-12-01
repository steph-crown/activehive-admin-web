export * from "./role";

export type UserAddress = {
  city: string;
  state: string;
  street: string;
  country: string;
  zipCode: string;
};

export type OperatingHoursDay = {
  open: string;
  close: string;
  isOpen: boolean;
};

export type OperatingHours = Record<string, OperatingHoursDay>;

export type OwnedGym = {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  coverImage: string | null;
  address: UserAddress | null;
  phoneNumber: string | null;
  email: string | null;
  website: string | null;
  operatingHours: OperatingHours | null;
  amenities: string[] | null;
  facilities: string[] | null;
  ownerId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

/** Minimal gym shape attached to a user row when the API joins it. */
export type UserLinkedGym = {
  id: string;
  name: string;
  address?: UserAddress | null;
  phoneNumber?: string | null;
  email?: string | null;
};

export type User = {
  id: string;
  email: string;
  password: string;
  phoneNumber: string | null;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  profileImage: string | null;
  role: string;
  status: string;
  isEmailVerified: boolean;
  emailVerificationToken: string | null;
  passwordResetToken: string | null;
  passwordResetExpires: string | null;
  passwordSetupToken: string | null;
  passwordSetupExpires: string | null;
  gymId: string | null;
  specialization: string | null;
  bio: string | null;
  address: UserAddress | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  /** Only present when the endpoint joins gyms (gym owners list does; users list does not). */
  ownedGyms?: OwnedGym[];
  gym: UserLinkedGym | null;
  trainerGyms: UserLinkedGym[];
};
