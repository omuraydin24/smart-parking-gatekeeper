import type { UserRole } from '@prisma/client';

/** Safe user shape attached to the request (never includes passwordHash). */
export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  apartmentId: string | null;
  canRemoteOpen: boolean;
};

export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
};
