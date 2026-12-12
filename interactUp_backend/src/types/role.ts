export const USER_ROLES = [
  "member",
  "admin",
  "super_admin",
] as const;

export type UserRole = (typeof USER_ROLES)[number];
