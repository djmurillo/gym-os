import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { tenants, locations } from "./schema";

async function seed() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("ERROR: DATABASE_URL is not set in .env.local");
    process.exit(1);
  }

  const client = postgres(connectionString, { prepare: false });
  const db = drizzle(client);

  console.log("Seeding default tenant and location...\n");

  const [tenant] = await db
    .insert(tenants)
    .values({
      name: "GymFlow Default Gym",
      slug: "default-gym",
      email: "admin@gymflow.local",
    })
    .returning({ id: tenants.id });

  const [location] = await db
    .insert(locations)
    .values({
      tenantId: tenant.id,
      name: "Main Branch",
      address: "123 Fitness Street",
      city: "Manila",
      capacity: 100,
    })
    .returning({ id: locations.id });

  console.log("Seed complete! Add these to your .env.local:\n");
  console.log(`DEFAULT_TENANT_ID=${tenant.id}`);
  console.log(`DEFAULT_LOCATION_ID=${location.id}`);

  await client.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
