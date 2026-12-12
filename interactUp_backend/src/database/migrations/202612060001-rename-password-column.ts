import type { QueryInterface } from "sequelize";

export const renamePasswordColumn = {
  name: "202612060001-rename-password-column",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    await context.renameColumn("users", "password", "password_hash");
  },
  async down({ context }: { context: QueryInterface }): Promise<void> {
    await context.renameColumn("users", "password_hash", "password");
  },
};
