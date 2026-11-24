import { mkdir, readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";

import pg from "pg";

type LocalDb = {
  query: <T>(text: string, params?: unknown[]) => Promise<{ rows: T[] }>;
  exec: (text: string) => Promise<unknown>;
};

const require = createRequire(`${process.cwd()}/package.json`);

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

type DatabaseGlobal = typeof globalThis & {
  __sidewinkPool?: pg.Pool;
  __sidewinkLocal?: Promise<LocalDb>;
};

const shared = globalThis as DatabaseGlobal;

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (databaseUrl !== "") {
    shared.__sidewinkPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await shared.__sidewinkPool.query(text, params)).rows as T[];
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is required.");
  }
  shared.__sidewinkLocal ??= startLocal().catch((error: unknown) => {
    shared.__sidewinkLocal = undefined;
    throw error;
  });
  return (await (await shared.__sidewinkLocal).query<T>(text, params)).rows;
}

async function startLocal(): Promise<LocalDb> {
  const { PGlite } = require("@electric-sql/pglite") as { PGlite: new (path?: string) => LocalDb };
  await mkdir(".data/pglite", { recursive: true });
  const db = new PGlite(".data/pglite");
  await db.exec("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())");
  const files = (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort();
  const done = new Set((await db.query<{ name: string }>("select name from schema_migrations")).rows.map((row) => row.name));
  for (const file of files) {
    if (done.has(file)) continue;
    await db.exec(await readFile(`migrations/${file}`, "utf8"));
    await db.query("insert into schema_migrations (name) values ($1)", [file]);
  }
  return db;
}
