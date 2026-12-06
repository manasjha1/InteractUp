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

    dialectOptions: {
      allowPublicKeyRetrieval: true,
    },

    pool: {
      max: 10,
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
  await sequelize.authenticate();
  console.info("MySQL database connected successfully");
}
