import { sequelize } from "../config/database.js";

try {
  await sequelize.authenticate();
  console.info("No seed data is defined. Add only approved reference data or the secure Phase 3 admin bootstrap here.");
} finally {
  await sequelize.close();
}
