import { DataTypes } from "sequelize";
import type { QueryInterface } from "sequelize";

export const userActivities = {
  name: "202612130001-user-activities",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    await context.createTable("user_activities", {
      id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
      user_id: { type: DataTypes.UUID, allowNull: false },
      type: {
        type: DataTypes.ENUM("visit", "link_click", "practice_session", "circle_match", "event_participation"),
        allowNull: false,
      },
      description: { type: DataTypes.STRING(200), allowNull: false },
      target_url: { type: DataTypes.STRING(2048), allowNull: true },
      activity_date: { type: DataTypes.DATEONLY, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    });
    await context.addIndex("user_activities", ["user_id", "activity_date"], {
      name: "user_activities_user_date_idx",
    });
    await context.addIndex("user_activities", ["user_id", "created_at"], {
      name: "user_activities_user_created_idx",
    });
    await context.addConstraint("user_activities", {
      fields: ["user_id"],
      type: "foreign key",
      name: "user_activities_user_id_fk",
      references: { table: "users", field: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  },

  async down({ context }: { context: QueryInterface }): Promise<void> {
    await context.dropTable("user_activities");
  },
};
