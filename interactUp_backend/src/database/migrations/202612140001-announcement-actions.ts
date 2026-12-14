import { DataTypes } from "sequelize";
import type { QueryInterface } from "sequelize";

export const announcementActions = {
  name: "202612140001-announcement-actions",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    await context.addColumn("announcements", "soft_skill_focus", {
      type: DataTypes.STRING(500),
      allowNull: false,
      defaultValue: "",
    });
    await context.addColumn("announcements", "action_label", {
      type: DataTypes.STRING(80),
      allowNull: true,
      defaultValue: null,
    });
    await context.addColumn("announcements", "action_url", {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
    });
    await context.changeColumn("announcements", "status", {
      type: DataTypes.ENUM("draft", "published", "completed", "cancelled"),
      allowNull: false,
      defaultValue: "draft",
    });
  },

  async down({ context }: { context: QueryInterface }): Promise<void> {
    await context.sequelize.query(
      "UPDATE announcements SET status = 'published' WHERE status IN ('completed', 'cancelled')",
    );
    await context.changeColumn("announcements", "status", {
      type: DataTypes.ENUM("draft", "published"),
      allowNull: false,
      defaultValue: "draft",
    });
    await context.removeColumn("announcements", "action_url");
    await context.removeColumn("announcements", "action_label");
    await context.removeColumn("announcements", "soft_skill_focus");
  },
};
