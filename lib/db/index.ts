import "server-only";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// Deliberately does not validate DATABASE_URL at import time - this module
// is pulled in by route handlers that Next.js touches during the build's
// page-data-collection pass even for routes that only ever run at request
// time, so throwing here would fail `next build` before any keys exist.
// The placeholder is a syntactically valid connection string that only
// fails once a query actually runs against it.
const sql = neon(process.env.DATABASE_URL || "postgresql://user:pass@localhost/db");
export const db = drizzle(sql, { schema });
