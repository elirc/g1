import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

function createDatabase(url: string) {
  return drizzle(neon(url), {
    schema,
  });
}

type DatabaseInstance = ReturnType<typeof createDatabase>;

declare global {
  var __bagelAtlasDb: DatabaseInstance | undefined;
}

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not configured. Set it in your environment before using the database.",
    );
  }

  if (process.env.NODE_ENV === "production") {
    return createDatabase(databaseUrl);
  }

  if (!global.__bagelAtlasDb) {
    global.__bagelAtlasDb = createDatabase(databaseUrl);
  }

  return global.__bagelAtlasDb;
}

export type Db = ReturnType<typeof getDb>;
