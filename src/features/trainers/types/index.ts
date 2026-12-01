import type { User, UserAddress } from "@/features/users/types";

export type Trainer = User & {
  isFreelanceTrainer?: boolean;
  /** First assigned gym (the API adds it to each row). */
  gym: User["gym"];
  /** Every assigned gym. */
  gyms?: NonNullable<User["gym"]>[];
};

export type TrainerGym = {
  id: string;
  name: string;
  address?: UserAddress | null;
  phoneNumber?: string | null;
  email?: string | null;
  [key: string]: unknown;
};
