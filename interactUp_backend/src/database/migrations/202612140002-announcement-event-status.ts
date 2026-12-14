import { DataTypes } from "sequelize";
import type { QueryInterface } from "sequelize";

const legacyStatuses = ["draft", "published", "completed", "cancelled"] as const;
const eventStatuses = ["active", "live", "ongoing", "closed"] as const;

export const announcementEventStatus = {
  name: "202612140002-announcement-event-status",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    await context.removeIndex("announcements", "announcements_publication_idx");
    await context.addColumn("announcements", "publication_status", {
      type: DataTypes.ENUM("draft", "published"),
      allowNull: false,
      defaultValue: "draft",
    });
    await context.changeColumn("announcements", "status", {
      type: DataTypes.ENUM(...legacyStatuses, ...eventStatuses),
      allowNull: false,
      defaultValue: "active",
    });
    await context.sequelize.query(
      `UPDATE announcements
       SET publication_status = CASE
         WHEN status = 'draft' THEN 'draft'
         ELSE 'published'
       END,
       status = CASE status
         WHEN 'published' THEN 'live'
         WHEN 'completed' THEN 'closed'
         WHEN 'cancelled' THEN 'closed'
         ELSE 'active'
       END`,
    );
    await context.changeColumn("announcements", "status", {
      type: DataTypes.ENUM(...eventStatuses),
      allowNull: false,
      defaultValue: "active",
    });
    await context.addIndex(
      "announcements",
      ["publication_status", "published_at"],
      { name: "announcements_publication_status_idx" },
    );
  },

  async down({ context }: { context: QueryInterface }): Promise<void> {
    await context.removeIndex(
      "announcements",
      "announcements_publication_status_idx",
    );
    await context.changeColumn("announcements", "status", {
      type: DataTypes.ENUM(...legacyStatuses, ...eventStatuses),
      allowNull: false,
      defaultValue: "active",
    });
    await context.sequelize.query(
      `UPDATE announcements
       SET status = CASE
         WHEN publication_status = 'draft' THEN 'draft'
         WHEN status = 'closed' THEN 'completed'
         ELSE 'published'
       END`,
    );
    await context.changeColumn("announcements", "status", {
      type: DataTypes.ENUM(...legacyStatuses),
      allowNull: false,
      defaultValue: "draft",
    });
    await context.removeColumn("announcements", "publication_status");
    await context.addIndex("announcements", ["status", "published_at"], {
      name: "announcements_publication_idx",
    });
  },
};
