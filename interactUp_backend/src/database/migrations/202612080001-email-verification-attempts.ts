import { DataTypes } from "sequelize";
import type { QueryInterface } from "sequelize";

export const emailVerificationAttempts = {
  name: "202612080001-email-verification-attempts",
  async up({ context }: { context: QueryInterface }): Promise<void> {
    const columns = await context.describeTable("email_verification_tokens");
    if (!("attempts" in columns)) {
      await context.addColumn("email_verification_tokens", "attempts", {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }
  },
  async down({ context }: { context: QueryInterface }): Promise<void> {
    const columns = await context.describeTable("email_verification_tokens");
    if ("attempts" in columns) {
      await context.removeColumn("email_verification_tokens", "attempts");
    }
  },
};
