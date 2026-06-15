import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";

export * from "./schema";

export type DbClient = ReturnType<typeof drizzle<typeof schema>>;

/**
 * Initializes and returns a SQLite database client using Drizzle ORM.
 */
export function getDb(dbPath: string): DbClient {
  const sqlite = new Database(dbPath);
  
  // Enable WAL mode for better performance in concurrent setups
  sqlite.pragma("journal_mode = WAL");
  
  return drizzle(sqlite, { schema });
}
