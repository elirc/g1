import "dotenv/config";

import { getDb } from "./index";
import { cities } from "./schema";

const seedCities = [
  { name: "New York City", slug: "new-york-city", state: "NY" },
  { name: "Chicago", slug: "chicago", state: "IL" },
  { name: "Los Angeles", slug: "los-angeles", state: "CA" },
  { name: "Philadelphia", slug: "philadelphia", state: "PA" },
  { name: "Miami", slug: "miami", state: "FL" },
  { name: "Boston", slug: "boston", state: "MA" },
];

async function main() {
  const db = getDb();

  await db
    .insert(cities)
    .values(seedCities)
    .onConflictDoNothing({ target: cities.slug });

  console.log(`Seeded ${seedCities.length} cities (safe to re-run).`);
}

main().catch((error) => {
  console.error("Seed failed.");
  console.error(error);
  process.exit(1);
});
