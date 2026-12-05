import { DataTypes, type QueryInterface, type Sequelize } from "sequelize";

const id = { type: DataTypes.UUID, allowNull: false, primaryKey: true };
const created_at = {
  type: DataTypes.DATE,
  allowNull: false,
  defaultValue: DataTypes.NOW,
};
const updated_at = {
  type: DataTypes.DATE,
  allowNull: false,
  defaultValue: DataTypes.NOW,
};
const timestamps = { created_at, updated_at };
const uuid = { type: DataTypes.UUID, allowNull: false };
const nullableString = (length = 2048) => ({
  type: DataTypes.STRING(length),
  allowNull: true,
  defaultValue: null,
});

async function createTableIfMissing(
  context: QueryInterface,
  tableName: string,
  columns: Parameters<QueryInterface["createTable"]>[1],
): Promise<void> {
  const existingTables = await context.showAllTables();
  if (!existingTables.includes(tableName)) {
    await context.createTable(tableName, columns);
    return;
  }

  // MySQL commits DDL statement-by-statement. This also repairs tables left by
  // an earlier interrupted run of the initial migration.
  const existingColumns = await context.describeTable(tableName);
  if ("createdAt" in existingColumns && !("created_at" in existingColumns)) {
    await context.renameColumn(tableName, "createdAt", "created_at");
  }
  if ("updatedAt" in existingColumns && !("updated_at" in existingColumns)) {
    await context.renameColumn(tableName, "updatedAt", "updated_at");
  }
}

function hasNamedEntry(rows: unknown, key: string, name: string): boolean {
  return (
    Array.isArray(rows) &&
    rows.some(
      (row: unknown) =>
        typeof row === "object" &&
        row !== null &&
        key in row &&
        Reflect.get(row, key) === name,
    )
  );
}

async function addIndexIfMissing(
  context: QueryInterface,
  tableName: string,
  fields: string[],
  options: { name: string; unique?: boolean },
): Promise<void> {
  const indexes: unknown = await context.showIndex(tableName);
  if (!hasNamedEntry(indexes, "name", options.name)) {
    await context.addIndex(tableName, fields, options);
  }
}

async function addConstraintIfMissing(
  context: QueryInterface,
  tableName: string,
  options: NonNullable<Parameters<QueryInterface["addConstraint"]>[1]>,
): Promise<void> {
  const foreignKeys: unknown = await context.getForeignKeysForTables([
    tableName,
  ]);
  const tableKeys =
    typeof foreignKeys === "object" && foreignKeys !== null
      ? Reflect.get(foreignKeys, tableName)
      : undefined;
  const alreadyExists =
    typeof options.name === "string" &&
    Array.isArray(tableKeys) &&
    tableKeys.includes(options.name);
  if (!alreadyExists) {
    await context.addConstraint(tableName, options);
  }
}

export const initialSchema = {
  name: "202612050001-initial-schema",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    await createTableIfMissing(context, "users", {
      id,
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
      password: { type: DataTypes.STRING(255), allowNull: false },
      role: {
        type: DataTypes.ENUM("member", "admin", "super_admin"),
        allowNull: false,
        defaultValue: "member",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      email_verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      ...timestamps,
    });

    await createTableIfMissing(context, "member_profiles", {
      id,
      user_id: { ...uuid, unique: true },
      profile_image: nullableString(),
      phone_number: nullableString(32),
      institution: nullableString(180),
      course: nullableString(180),
      academic_year: nullableString(40),
      bio: { type: DataTypes.TEXT, allowNull: true, defaultValue: null },
      linkedin_url: nullableString(),
      ...timestamps,
    });

    await createTableIfMissing(context, "initiatives", {
      id,
      title: { type: DataTypes.STRING(180), allowNull: false },
      slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
      description: { type: DataTypes.TEXT, allowNull: false },
      category: { type: DataTypes.STRING(100), allowNull: false },
      thumbnail: nullableString(),
      status: {
        type: DataTypes.ENUM("draft", "published"),
        allowNull: false,
        defaultValue: "draft",
      },
      ...timestamps,
    });

    await createTableIfMissing(context, "events", {
      id,
      title: { type: DataTypes.STRING(180), allowNull: false },
      slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
      description: { type: DataTypes.TEXT, allowNull: false },
      event_type: {
        type: DataTypes.ENUM("online", "offline"),
        allowNull: false,
      },
      location: nullableString(255),
      start_date: { type: DataTypes.DATE, allowNull: false },
      end_date: { type: DataTypes.DATE, allowNull: false },
      registration_deadline: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      thumbnail: nullableString(),
      capacity: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        defaultValue: null,
      },
      status: {
        type: DataTypes.ENUM("draft", "published", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "draft",
      },
      ...timestamps,
    });
    await addIndexIfMissing(context, "events", ["status", "start_date"], {
      name: "events_status_start_idx",
    });
    await addIndexIfMissing(context, "events", ["registration_deadline"], {
      name: "events_deadline_idx",
    });

    await createTableIfMissing(context, "event_registrations", {
      id,
      user_id: uuid,
      event_id: uuid,
      registration_status: {
        type: DataTypes.ENUM("registered", "cancelled", "attended"),
        allowNull: false,
        defaultValue: "registered",
      },
      registered_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "event_registrations",
      ["user_id", "event_id"],
      { unique: true, name: "event_registrations_user_event_uq" },
    );
    await addIndexIfMissing(
      context,
      "event_registrations",
      ["event_id", "registration_status"],
      { name: "event_registrations_event_status_idx" },
    );

    await createTableIfMissing(context, "experiences", {
      id,
      title: { type: DataTypes.STRING(180), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      category: { type: DataTypes.STRING(100), allowNull: false },
      image: nullableString(),
      event_date: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
      status: {
        type: DataTypes.ENUM("draft", "published", "completed"),
        allowNull: false,
        defaultValue: "draft",
      },
      ...timestamps,
    });
    await addIndexIfMissing(context, "experiences", ["status", "event_date"], {
      name: "experiences_status_date_idx",
    });

    await createTableIfMissing(context, "certificates", {
      id,
      user_id: uuid,
      title: { type: DataTypes.STRING(180), allowNull: false },
      certificate_number: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      certificate_type: { type: DataTypes.STRING(100), allowNull: false },
      issue_date: { type: DataTypes.DATEONLY, allowNull: false },
      file_url: nullableString(),
      verification_status: {
        type: DataTypes.ENUM("valid", "revoked"),
        allowNull: false,
        defaultValue: "valid",
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "certificates",
      ["user_id", "issue_date"],
      { name: "certificates_user_date_idx" },
    );

    await createTableIfMissing(context, "announcements", {
      id,
      title: { type: DataTypes.STRING(180), allowNull: false },
      slug: { type: DataTypes.STRING(200), allowNull: false, unique: true },
      content: { type: DataTypes.TEXT("long"), allowNull: false },
      thumbnail: nullableString(),
      published_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      status: {
        type: DataTypes.ENUM("draft", "published"),
        allowNull: false,
        defaultValue: "draft",
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "announcements",
      ["status", "published_at"],
      { name: "announcements_publication_idx" },
    );

    await createTableIfMissing(context, "applications", {
      id,
      applicant_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
        defaultValue: null,
      },
      applicant_name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false },
      phone_number: nullableString(32),
      institution: nullableString(180),
      application_type: {
        type: DataTypes.ENUM(
          "Membership",
          "Core Committee",
          "Volunteer",
          "Partnership",
        ),
        allowNull: false,
      },
      answers: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
      status: {
        type: DataTypes.ENUM("pending", "under_review", "approved", "rejected"),
        allowNull: false,
        defaultValue: "pending",
      },
      reviewed_by: {
        type: DataTypes.UUID,
        allowNull: true,
        defaultValue: null,
      },
      reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "applications",
      ["status", "application_type", "created_at"],
      { name: "applications_review_queue_idx" },
    );
    await addIndexIfMissing(
      context,
      "applications",
      ["email", "application_type", "status"],
      { name: "applications_duplicate_check_idx" },
    );

    await createTableIfMissing(context, "team_members", {
      id,
      name: { type: DataTypes.STRING(120), allowNull: false },
      designation: { type: DataTypes.STRING(120), allowNull: false },
      department: nullableString(120),
      profile_image: nullableString(),
      bio: { type: DataTypes.TEXT, allowNull: true, defaultValue: null },
      linkedin_url: nullableString(),
      display_order: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "team_members",
      ["status", "display_order"],
      { name: "team_members_order_idx" },
    );

    await createTableIfMissing(context, "partner_inquiries", {
      id,
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false },
      organization: { type: DataTypes.STRING(180), allowNull: false },
      subject: { type: DataTypes.STRING(180), allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM("new", "in_review", "responded", "closed"),
        allowNull: false,
        defaultValue: "new",
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "partner_inquiries",
      ["status", "created_at"],
      { name: "partner_inquiries_queue_idx" },
    );

    await createTableIfMissing(context, "audit_logs", {
      id,
      user_id: { type: DataTypes.UUID, allowNull: true, defaultValue: null },
      action: { type: DataTypes.STRING(100), allowNull: false },
      entity: { type: DataTypes.STRING(100), allowNull: false },
      entity_id: {
        type: DataTypes.STRING(100),
        allowNull: true,
        defaultValue: null,
      },
      metadata: { type: DataTypes.JSON, allowNull: true, defaultValue: null },
      ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true,
        defaultValue: null,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });
    await addIndexIfMissing(context, "audit_logs", ["user_id", "created_at"], {
      name: "audit_logs_actor_idx",
    });
    await addIndexIfMissing(context, "audit_logs", ["entity", "entity_id"], {
      name: "audit_logs_entity_idx",
    });
    await addIndexIfMissing(context, "audit_logs", ["created_at"], {
      name: "audit_logs_created_idx",
    });

    await createTableIfMissing(context, "refresh_tokens", {
      id,
      user_id: uuid,
      token_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      expires_at: { type: DataTypes.DATE, allowNull: false },
      revoked_at: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
      replaced_by_token_id: {
        type: DataTypes.UUID,
        allowNull: true,
        defaultValue: null,
      },
      user_agent: {
        type: DataTypes.STRING(512),
        allowNull: true,
        defaultValue: null,
      },
      ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true,
        defaultValue: null,
      },
      ...timestamps,
    });
    await addIndexIfMissing(
      context,
      "refresh_tokens",
      ["user_id", "expires_at"],
      { name: "refresh_tokens_user_expiry_idx" },
    );
    await addIndexIfMissing(context, "refresh_tokens", ["revoked_at"], {
      name: "refresh_tokens_revoked_idx",
    });

    for (const tableName of [
      "password_reset_tokens",
      "email_verification_tokens",
    ] as const) {
      await createTableIfMissing(context, tableName, {
        id,
        user_id: uuid,
        token_hash: {
          type: DataTypes.STRING(255),
          allowNull: false,
          unique: true,
        },
        expires_at: { type: DataTypes.DATE, allowNull: false },
        used_at: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
        ...timestamps,
      });
      await addIndexIfMissing(context, tableName, ["user_id", "expires_at"], {
        name: `${tableName}_user_expiry_idx`,
      });
      await addIndexIfMissing(context, tableName, ["used_at", "expires_at"], {
        name: `${tableName}_usage_expiry_idx`,
      });
    }

    const foreignKeys = [
      ["member_profiles", "user_id", "users", "RESTRICT"],
      ["event_registrations", "user_id", "users", "RESTRICT"],
      ["event_registrations", "event_id", "events", "RESTRICT"],
      ["certificates", "user_id", "users", "RESTRICT"],
      ["applications", "applicant_user_id", "users", "SET NULL"],
      ["applications", "reviewed_by", "users", "SET NULL"],
      ["audit_logs", "user_id", "users", "SET NULL"],
      ["refresh_tokens", "user_id", "users", "RESTRICT"],
      ["refresh_tokens", "replaced_by_token_id", "refresh_tokens", "SET NULL"],
      ["password_reset_tokens", "user_id", "users", "RESTRICT"],
      ["email_verification_tokens", "user_id", "users", "RESTRICT"],
    ] as const;

    for (const [
      tableName,
      columnName,
      referencedTable,
      onDelete,
    ] of foreignKeys) {
      await addConstraintIfMissing(context, tableName, {
        fields: [columnName],
        type: "foreign key",
        name: `${tableName}_${columnName}_fk`,
        references: { table: referencedTable, field: "id" },
        onDelete,
        onUpdate: "CASCADE",
      });
    }

    console.info("Running initial schema migration...");

    console.info("Database:", await context.sequelize?.getDatabaseName());

    // Keep your existing table creation code here.

    console.info("Initial schema migration completed.");
  },

  async down({ context }: { context: QueryInterface }): Promise<void> {
    for (const tableName of [
      "email_verification_tokens",
      "password_reset_tokens",
      "refresh_tokens",
      "audit_logs",
      "partner_inquiries",
      "team_members",
      "applications",
      "announcements",
      "certificates",
      "experiences",
      "event_registrations",
      "events",
      "initiatives",
      "member_profiles",
      "users",
    ]) {
      await context.dropTable(tableName, { cascade: true });
    }
  },
};

export type InitialMigrationDatabase = Sequelize;
