export type UserRole = 'ADMIN' | 'RESIDENT';

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  apartmentId: string | null;
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

export type Apartment = {
  id: string;
  block: string;
  flatNumber: string;
  residentName: string;
  phone: string;
  vehicles: Vehicle[];
};

export type Vehicle = {
  id: string;
  plateNumber: string;
  brandModel: string;
  isInside: boolean;
  apartmentId: string;
  apartment?: Apartment;
};

export type GateEvent = {
  id?: string;
  gateEventId?: string;
  plateNumber: string;
  direction: 'ENTRY' | 'EXIT';
  decision: string;
  openGate?: boolean;
  message?: string;
  blockingPlateNumber?: string;
  snapshotUrl?: string | null;
  createdAt?: string;
  emittedAt?: string;
};

export type Violation = {
  id: string;
  type: string;
  description: string;
  isResolved: boolean;
  createdAt: string;
  apartment: Pick<Apartment, 'id' | 'block' | 'flatNumber' | 'residentName'>;
  vehicle: Pick<Vehicle, 'id' | 'plateNumber' | 'brandModel'>;
};
