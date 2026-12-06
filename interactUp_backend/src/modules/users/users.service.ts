import {
  Op,
  Transaction,
  UniqueConstraintError,
  type FindOptions,
  type WhereOptions,
} from "sequelize";
import { sequelize } from "../../config/database.js";
import { User, type UserFields } from "../../models/index.js";
import type { AuthenticatedUser } from "../../types/auth.js";
import type { UserRole } from "../../types/role.js";
import { ApiError } from "../../utils/ApiError.js";
import { hashPassword } from "../../utils/password.js";
import type { CreateUserInput, ListUsersInput, UpdateUserInput } from "./users.validation.js";

const safeUserAttributes = [
  "id",
  "name",
  "email",
  "role",
  "isActive",
  "emailVerifiedAt",
  "createdAt",
  "updatedAt",
] as const;

export interface UserView {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

type UserInstance = ReturnType<typeof User.build>;

function toUserView(user: UserInstance): UserView {
  return {
    id: user.getDataValue("id"),
    name: user.getDataValue("name"),
    email: user.getDataValue("email"),
    role: user.getDataValue("role"),
    isActive: user.getDataValue("isActive"),
    emailVerifiedAt: user.getDataValue("emailVerifiedAt"),
    createdAt: user.getDataValue("createdAt"),
    updatedAt: user.getDataValue("updatedAt"),
  };
}

function notFound(): ApiError {
  return new ApiError(404, "USER_NOT_FOUND", "User not found");
}

function ensureManageableBy(actor: AuthenticatedUser, target: UserInstance): void {
  if (actor.role === "admin" && target.getDataValue("role") !== "member") {
    throw notFound();
  }
}

function asConflict(error: unknown): never {
  if (error instanceof UniqueConstraintError) {
    throw new ApiError(409, "EMAIL_ALREADY_IN_USE", "An account with this email already exists");
  }
  throw error;
}

export async function createUser(input: CreateUserInput, actor: AuthenticatedUser): Promise<UserView> {
  const role = input.role ?? "member";
  if (actor.role === "admin" && role !== "member") {
    throw new ApiError(403, "ROLE_ASSIGNMENT_FORBIDDEN", "Admins can create member accounts only");
  }

  const passwordHash = await hashPassword(input.password);
  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role,
    });
    return toUserView(user);
  } catch (error: unknown) {
    asConflict(error);
  }
}

export async function listUsers(
  input: ListUsersInput,
  actor: AuthenticatedUser,
): Promise<{ users: UserView[]; pagination: { page: number; limit: number; totalRecords: number; totalPages: number } }> {
  const filters: WhereOptions<UserFields>[] = [];
  if (actor.role === "admin") {
    if (input.role && input.role !== "member") {
      throw new ApiError(403, "USER_SCOPE_FORBIDDEN", "Admins can list member accounts only");
    }
    filters.push({ role: "member" });
  } else if (input.role) {
    filters.push({ role: input.role });
  }

  if (input.status) {
    filters.push({ isActive: input.status === "active" });
  }

  if (input.search) {
    const escapedSearch = input.search.replace(/[\\%_]/g, "\\$&");
    filters.push({
      [Op.or]: [
        { name: { [Op.like]: `%${escapedSearch}%` } },
        { email: { [Op.like]: `%${escapedSearch}%` } },
      ],
    });
  }

  const where: WhereOptions<UserFields> = filters.length ? { [Op.and]: filters } : {};
  const result = await User.findAndCountAll({
    where,
    attributes: [...safeUserAttributes],
    limit: input.limit,
    offset: (input.page - 1) * input.limit,
    order: [["createdAt", "DESC"]],
  });

  const totalRecords = result.count;
  return {
    users: result.rows.map(toUserView),
    pagination: {
      page: input.page,
      limit: input.limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / input.limit),
    },
  };
}

async function findManagedUser(
  id: string,
  actor: AuthenticatedUser,
  transaction?: Transaction,
): Promise<UserInstance> {
  const options: FindOptions<UserFields> = { attributes: [...safeUserAttributes] };
  if (transaction) {
    options.transaction = transaction;
    options.lock = transaction.LOCK.UPDATE;
  }

  const user = await User.findByPk(id, options);
  if (!user) {
    throw notFound();
  }
  ensureManageableBy(actor, user);
  return user;
}

export async function getUser(id: string, actor: AuthenticatedUser): Promise<UserView> {
  return toUserView(await findManagedUser(id, actor));
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  actor: AuthenticatedUser,
): Promise<UserView> {
  try {
    const user = await findManagedUser(id, actor);
    await user.update(input);
    return toUserView(user);
  } catch (error: unknown) {
    asConflict(error);
  }
}

async function ensureAnActiveSuperAdminRemains(
  user: UserInstance,
  nextRole: UserRole,
  nextIsActive: boolean,
  transaction: Transaction,
): Promise<void> {
  const isActiveSuperAdmin =
    user.getDataValue("role") === "super_admin" && user.getDataValue("isActive");
  const remainsSuperAdmin = nextRole === "super_admin" && nextIsActive;

  if (!isActiveSuperAdmin || remainsSuperAdmin) {
    return;
  }

  const activeSuperAdmins = await User.count({
    where: { role: "super_admin", isActive: true },
    transaction,
  });

  if (activeSuperAdmins <= 1) {
    throw new ApiError(
      409,
      "LAST_ACTIVE_SUPER_ADMIN",
      "The last active Super Admin cannot be deactivated or demoted",
    );
  }
}

export async function updateUserStatus(
  id: string,
  isActive: boolean,
  actor: AuthenticatedUser,
): Promise<UserView> {
  if (id === actor.id && !isActive) {
    throw new ApiError(409, "CANNOT_DEACTIVATE_SELF", "You cannot deactivate your own account");
  }

  return sequelize.transaction(
    { isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE },
    async (transaction) => {
      const user = await findManagedUser(id, actor, transaction);
      await ensureAnActiveSuperAdminRemains(
        user,
        user.getDataValue("role"),
        isActive,
        transaction,
      );
      await user.update({ isActive }, { transaction });
      return toUserView(user);
    },
  );
}

export async function updateUserRole(
  id: string,
  role: UserRole,
  actor: AuthenticatedUser,
): Promise<UserView> {
  if (actor.role !== "super_admin") {
    throw new ApiError(403, "ROLE_ASSIGNMENT_FORBIDDEN", "Only a Super Admin can change account roles");
  }
  if (id === actor.id && role !== "super_admin") {
    throw new ApiError(409, "CANNOT_DEMOTE_SELF", "You cannot change your own Super Admin role");
  }

  return sequelize.transaction(
    { isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE },
    async (transaction) => {
      const user = await findManagedUser(id, actor, transaction);
      await ensureAnActiveSuperAdminRemains(
        user,
        role,
        user.getDataValue("isActive"),
        transaction,
      );
      await user.update({ role }, { transaction });
      return toUserView(user);
    },
  );
}
