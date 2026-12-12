import { DataTypes } from "sequelize";
import type { QueryInterface } from "sequelize";

async function tableExists(context: QueryInterface, tableName: string): Promise<boolean> {
  return (await context.showAllTables()).includes(tableName);
}

export const firebaseMemberData = {
  name: "202612120001-firebase-member-data",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    const userColumns = await context.describeTable("users");
    if (!("firebase_uid" in userColumns)) {
      await context.addColumn("users", "firebase_uid", {
        type: DataTypes.STRING(128),
        allowNull: true,
      });
    }
    const updatedUserColumns = await context.describeTable("users");
    if ("password_hash" in updatedUserColumns) {
      await context.changeColumn("users", "password_hash", {
        type: DataTypes.STRING(255),
        allowNull: true,
        defaultValue: null,
      });
    }

    const userIndexes: unknown = await context.showIndex("users");
    if (
      !Array.isArray(userIndexes) ||
      !userIndexes.some((index) => typeof index === "object" && index !== null && Reflect.get(index, "name") === "users_firebase_uid_unique")
    ) {
      await context.addIndex("users", ["firebase_uid"], {
        name: "users_firebase_uid_unique",
        unique: true,
      });
    }

    if (!(await tableExists(context, "circle_matches"))) {
      await context.createTable("circle_matches", {
        id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
        user_id: { type: DataTypes.UUID, allowNull: false, unique: true },
        answers: { type: DataTypes.JSON, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      });
      await context.addConstraint("circle_matches", {
        fields: ["user_id"],
        type: "foreign key",
        name: "circle_matches_user_id_fk",
        references: { table: "users", field: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
    }

    if (!(await tableExists(context, "practice_sessions"))) {
      await context.createTable("practice_sessions", {
        id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
        user_id: { type: DataTypes.UUID, allowNull: false },
        prompt_id: { type: DataTypes.STRING(80), allowNull: false },
        prompt: { type: DataTypes.STRING(500), allowNull: false },
        duration_seconds: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        transcript: { type: DataTypes.TEXT, allowNull: false },
        fluency: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        relevance: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        words_per_minute: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        filler_count: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      });
      await context.addIndex("practice_sessions", ["user_id", "created_at"], {
        name: "practice_sessions_user_created_idx",
      });
      await context.addConstraint("practice_sessions", {
        fields: ["user_id"],
        type: "foreign key",
        name: "practice_sessions_user_id_fk",
        references: { table: "users", field: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
    }
  },

  async down({ context }: { context: QueryInterface }): Promise<void> {
    const columns = await context.describeTable("users");
    if ("password_hash" in columns) {
      const [rows] = await context.sequelize.query(
        "SELECT COUNT(*) AS total FROM users WHERE password_hash IS NULL",
      );
      const missingPasswordHashes = Array.isArray(rows) && rows[0] ? Number(Reflect.get(rows[0], "total")) : 0;
      if (missingPasswordHashes > 0) {
        throw new Error("Cannot roll back Firebase member-data migration while Firebase-only user rows exist.");
      }
    }

    const [hasCircleMatch, hasPracticeSessions] = await Promise.all([
      tableExists(context, "circle_matches"),
      tableExists(context, "practice_sessions"),
    ]);
    if (hasPracticeSessions) await context.dropTable("practice_sessions");
    if (hasCircleMatch) await context.dropTable("circle_matches");

    if ("password_hash" in columns) {
      await context.changeColumn("users", "password_hash", {
        type: DataTypes.STRING(255),
        allowNull: false,
      });
    }
    const indexes: unknown = await context.showIndex("users");
    if (Array.isArray(indexes) && indexes.some((index) => typeof index === "object" && index !== null && Reflect.get(index, "name") === "users_firebase_uid_unique")) {
      await context.removeIndex("users", "users_firebase_uid_unique");
    }
    if ("firebase_uid" in columns) await context.removeColumn("users", "firebase_uid");
  },
};
