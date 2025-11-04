import { defineConfig, env } from "prisma/config";
import dotenv from "dotenv";

// Load environment variables from .env when using a custom Prisma config
dotenv.config();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
