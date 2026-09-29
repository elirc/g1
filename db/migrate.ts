import "dotenv/config";

import path from "node:path";

import { migrate } from "drizzle-orm/neon-http/migrator";

import { getDb } from "./index";

async function main() {
  const db = getDb();

  await migrate(db, {
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  });

  console.log("Migrations applied successfully.");
}

main().catch((error) => {
  console.error("Migration failed.");
  console.error(error);
  process.exit(1);
});
