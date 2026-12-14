import { Sequelize } from "sequelize";
import { env } from "./env.js";

export const sequelize = new Sequelize(
  env.DB_NAME,
  env.DB_USER,
  env.DB_PASSWORD,
  {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: "mysql",
    logging: false,

    dialectOptions:
      env.NODE_ENV === "production"
        ? {
            ssl: {
              minVersion: "TLSv1.2",
              rejectUnauthorized: true,
            },
          }
        : {
            allowPublicKeyRetrieval: true,
          },

    pool: {
      max: 5,
      min: 0,
      acquire: 30_000,
      idle: 10_000,
    },

    define: {
      timestamps: true,
      underscored: true,
    },
  },
);

export async function connectDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.info("MySQL-compatible database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
}
