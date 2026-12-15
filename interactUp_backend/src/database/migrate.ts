import { Umzug, SequelizeStorage } from "umzug";
import { sequelize } from "../config/database.js";
import { initialSchema } from "./migrations/202612050001-initial-schema.js";
import { renamePasswordColumn } from "./migrations/202612060001-rename-password-column.js";
import { emailVerificationAttempts } from "./migrations/202612080001-email-verification-attempts.js";
import { firebaseMemberData } from "./migrations/202612120001-firebase-member-data.js";
import { userActivities } from "./migrations/202612130001-user-activities.js";
import { announcementActions } from "./migrations/202612140001-announcement-actions.js";
import { announcementEventStatus } from "./migrations/202612140002-announcement-event-status.js";
import { seedAnnouncementsMigration } from "./migrations/202612150001-seed-announcements.js";

const migrator = new Umzug({
  migrations: [
    initialSchema,
    renamePasswordColumn,
    emailVerificationAttempts,
    firebaseMemberData,
    userActivities,
    announcementActions,
    announcementEventStatus,
    seedAnnouncementsMigration,
  ],
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

try {
  console.log("Migration database:", sequelize.getDatabaseName());
  await sequelize.authenticate();
  if (process.argv[2] === "down") {
    await migrator.down();
  } else {
    await migrator.up();
  }
  console.log("Executed migrations:", await migrator.executed());
} finally {
  await sequelize.close();
}
