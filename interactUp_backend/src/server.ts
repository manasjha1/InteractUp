import "dotenv/config";

import { app } from "./app.js";
import { connectDatabase, sequelize } from "./config/database.js";
import { env } from "./config/env.js";
import "./models/index.js";

async function startServer(): Promise<void> {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    console.info(`InteractUp API listening on port ${env.PORT}`);
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    console.info(`${signal} received; shutting down gracefully`);

    server.close(() => {
      void sequelize.close().finally(() => process.exit(0));
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

startServer().catch((error: unknown) => {
  console.error("Failed to start InteractUp API", error);
  process.exitCode = 1;
});
