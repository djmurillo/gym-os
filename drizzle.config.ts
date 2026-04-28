import { config } from "dotenv";
config({ path: ".env.local" });
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./lib/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    // Use DIRECT_URL (port 5432) for migrations — bypasses Supavisor pooler
    url: process.env.DIRECT_URL!,
  },
});
