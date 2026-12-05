import { Umzug, SequelizeStorage } from "umzug";
import { sequelize } from "../config/database.js";
import { initialSchema } from "./migrations/202612050001-initial-schema.js";

const migrator = new Umzug({
  migrations: [initialSchema],
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

try {
  await sequelize.authenticate();
  if (process.argv[2] === "down") {
    await migrator.down();
  } else {
    await migrator.up();
  }
} finally {
  await sequelize.close();
}
