export type Specialty = {
  id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type SpecialtyPayload = {
  name?: string;
  description?: string;
  icon?: string;
  isActive?: boolean;
  displayOrder?: number;
};
