import type { UserFields } from "../models/index.js";

export type AuthenticatedUser = Pick<UserFields, "id" | "name" | "email" | "role">;
