#!/usr/bin/env node
/**
 * Runner migrasi SQL otomatis untuk Supabase/Postgres.
 *
 * - Menerapkan file `supabase/migrations/*.sql` yang belum tercatat di
 *   `supabase_migrations.schema_migrations` (tabel yang sama dengan Supabase CLI).
 * - Setiap migrasi dijalankan dalam transaksi; gagal = rollback, tidak tercatat.
 * - Memakai advisory lock agar aman saat dev server & build jalan bersamaan.
 * - Mode `--auto` (dipakai predev/prestart): diam saja bila kredensial DB
 *   belum diatur, sehingga aplikasi tetap bisa dijalankan.
 *
 * Kredensial yang dibaca (dari environment atau .env.local / .env):
 *   1. DATABASE_URL / SUPABASE_DB_URL / POSTGRES_URL / DIRECT_URL
 *   2. SUPABASE_DB_PASSWORD  (+ supabase/.temp/pooler-url hasil `supabase link`)
 *
 * Contoh:
 *   node scripts/migrate.mjs                # terapkan semua migrasi pending
 *   node scripts/migrate.mjs --status       # lihat status tanpa mengubah DB
 *   node scripts/migrate.mjs --baseline=0013  # tandai 0001..0013 sudah pernah jalan
 */

import { existsSync, readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Client } = pg;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS_DIR = path.join(ROOT, "supabase", "migrations");
const LOCK_KEY = 727001;

/** Versi terakhir yang dianggap sudah diterapkan di database lama saat tracking masih kosong. */
const DEFAULT_LEGACY_BASELINE = "0013";

const argv = process.argv.slice(2);
const hasFlag = (name) => argv.includes(name);
const getOption = (name) => {
  const prefix = `${name}=`;
  const hit = argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
};

function loadEnvFiles() {
  for (const file of [".env.local", ".env"]) {
    const full = path.join(ROOT, file);
    if (!existsSync(full)) continue;

    for (const rawLine of readFileSync(full, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;

      const eq = line.indexOf("=");
      if (eq <= 0) continue;

      const key = line.slice(0, eq).trim();
      let value = line.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (process.env[key] === undefined) process.env[key] = value;
    }
  }
}

function readTrimmed(file) {
  try {
    return readFileSync(file, "utf8").trim();
  } catch {
    return "";
  }
}

function resolveDatabaseUrl() {
  for (const key of [
    "DATABASE_URL",
    "SUPABASE_DB_URL",
    "POSTGRES_URL",
    "DIRECT_URL",
  ]) {
    const value = process.env[key];
    if (value && value.trim()) return value.trim();
  }

  const password = process.env.SUPABASE_DB_PASSWORD;
  if (!password) return null;

  const base =
    process.env.SUPABASE_POOLER_URL ||
    process.env.SUPABASE_DB_URL ||
    readTrimmed(path.join(ROOT, "supabase", ".temp", "pooler-url"));

  if (!base) return null;

  try {
    const url = new URL(base);
    url.password = password;
    return url.toString();
  } catch {
    return null;
  }
}

function createClient(connectionString) {
  let hostname = "";
  try {
    hostname = new URL(connectionString).hostname;
  } catch {
    // biarkan pg yang melaporkan connection string tidak valid
  }

  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(hostname);

  return new Client({
    connectionString,
    application_name: "umcheck-migrate",
    connectionTimeoutMillis: 15_000,
    // Supabase pooler/direct connection mewajibkan SSL.
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  });
}

function describeError(error) {
  if (error instanceof Error) {
    const code =
      "code" in error && typeof error.code === "string" && error.code
        ? ` (${error.code})`
        : "";
    return `${error.message || error.name}${code}`;
  }
  return String(error);
}

async function tableExists(client, schema, table) {
  const { rows } = await client.query(
    `select to_regclass($1) is not null as exists`,
    [`${schema}.${table}`],
  );
  return Boolean(rows[0]?.exists);
}

async function loadMigrations() {
  if (!existsSync(MIGRATIONS_DIR)) return [];

  const files = (await readdir(MIGRATIONS_DIR))
    .filter((file) => /^\d+_.+\.sql$/i.test(file))
    .sort((a, b) => a.localeCompare(b));

  return files.map((file) => {
    const match = file.match(/^(\d+)_(.+)\.sql$/i);
    return {
      file,
      version: match[1],
      name: match[2],
      path: path.join(MIGRATIONS_DIR, file),
    };
  });
}

async function main() {
  const auto = hasFlag("--auto");
  const dryRun = hasFlag("--status") || hasFlag("--dry-run");

  if (hasFlag("--help") || hasFlag("-h")) {
    console.log(
      [
        "Usage: node scripts/migrate.mjs [options]",
        "  --status            tampilkan status migrasi tanpa mengubah database",
        "  --auto              lewati dengan tenang bila kredensial DB belum diatur",
        "  --baseline=0000     tandai migrasi <= versi ini sudah diterapkan",
      ].join("\n"),
    );
    return;
  }

  loadEnvFiles();

  const connectionString = resolveDatabaseUrl();
  if (!connectionString) {
    const hint =
      "Kredensial DB belum diatur. Tambahkan SUPABASE_DB_PASSWORD=... atau DATABASE_URL=... ke .env.local";
    if (auto) {
      console.log(`[migrate] ${hint} — migrasi otomatis dilewati.`);
      return;
    }
    console.error(`[migrate] ${hint}`);
    process.exitCode = 1;
    return;
  }

  const migrations = await loadMigrations();
  if (migrations.length === 0) {
    console.log("[migrate] Tidak ada file migrasi di supabase/migrations.");
    return;
  }

  const client = createClient(connectionString);

  try {
    await client.connect();
  } catch (error) {
    console.error(`[migrate] Gagal terhubung ke database: ${describeError(error)}`);
    process.exitCode = 1;
    return;
  }

  try {
    await client.query("select pg_advisory_lock($1)", [LOCK_KEY]);

    const trackingExists = await tableExists(
      client,
      "supabase_migrations",
      "schema_migrations",
    );

    if (!trackingExists && !dryRun) {
      await client.query("create schema if not exists supabase_migrations");
      await client.query(`
        create table if not exists supabase_migrations.schema_migrations (
          version text primary key,
          statements text[],
          name text
        )
      `);
    }

    const applied = new Set();
    if (trackingExists) {
      const { rows } = await client.query(
        "select version from supabase_migrations.schema_migrations",
      );
      for (const row of rows) applied.add(String(row.version));
    }

    // Database lama yang sudah dibuat manual lewat SQL Editor belum punya
    // catatan migrasi. Tandai migrasi lama sebagai baseline agar tidak
    // dijalankan ulang, lalu migrasi setelahnya tetap diterapkan otomatis.
    const legacySchemaExists = await tableExists(client, "public", "profiles");
    const explicitBaseline = getOption("--baseline");
    const baseline =
      explicitBaseline ??
      (applied.size === 0 && legacySchemaExists
        ? process.env.MIGRATION_BASELINE || DEFAULT_LEGACY_BASELINE
        : null);

    if (baseline) {
      const baselineRows = migrations.filter(
        (migration) => migration.version <= baseline && !applied.has(migration.version),
      );

      for (const migration of baselineRows) {
        if (dryRun) {
          console.log(`[migrate] (baseline) ${migration.file}`);
          continue;
        }
        await client.query(
          `insert into supabase_migrations.schema_migrations (version, name, statements)
           values ($1, $2, null)
           on conflict (version) do nothing`,
          [migration.version, migration.name],
        );
        applied.add(migration.version);
        console.log(`[migrate] baseline ${migration.file}`);
      }
    }

    const pending = migrations.filter(
      (migration) => !applied.has(migration.version),
    );

    if (dryRun) {
      for (const migration of migrations) {
        console.log(
          `${applied.has(migration.version) ? "  applied" : "  pending"}  ${migration.file}`,
        );
      }
      console.log(
        `[migrate] ${applied.size} diterapkan, ${pending.length} menunggu.`,
      );
      return;
    }

    if (pending.length === 0) {
      console.log("[migrate] Semua migrasi sudah diterapkan.");
      return;
    }

    for (const migration of pending) {
      const sql = await readFile(migration.path, "utf8");
      process.stdout.write(`[migrate] Menerapkan ${migration.file} ... `);

      await client.query("begin");
      try {
        await client.query(sql);
        await client.query(
          `insert into supabase_migrations.schema_migrations (version, name, statements)
           values ($1, $2, null)
           on conflict (version) do nothing`,
          [migration.version, migration.name],
        );
        await client.query("commit");
        console.log("ok");
      } catch (error) {
        await client.query("rollback");
        console.log("gagal");
        throw new Error(`Migrasi ${migration.file} gagal: ${describeError(error)}`);
      }
    }

    console.log(`[migrate] Selesai. ${pending.length} migrasi baru diterapkan.`);
  } catch (error) {
    console.error(`[migrate] ${describeError(error)}`);
    process.exitCode = 1;
  } finally {
    try {
      await client.query("select pg_advisory_unlock($1)", [LOCK_KEY]);
    } catch {
      // koneksi mungkin sudah terputus
    }
    await client.end().catch(() => {});
  }
}

await main();
