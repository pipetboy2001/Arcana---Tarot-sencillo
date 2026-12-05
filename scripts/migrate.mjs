import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { Client } from "pg";
import { config } from "dotenv";

config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) {
  throw new Error("Falta DATABASE_URL_UNPOOLED en .env.local (correr `neon env pull`).");
}

const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../db/schema.sql");
const sql = readFileSync(schemaPath, "utf8");

const client = new Client({ connectionString });
await client.connect();
await client.query(sql);

const adminEmail = process.env.SEED_ADMIN_EMAIL;
if (adminEmail) {
  await client.query(
    `INSERT INTO allowed_emails (email) VALUES ($1) ON CONFLICT DO NOTHING`,
    [adminEmail]
  );
  await client.query(
    `INSERT INTO users (email, is_admin) VALUES ($1, TRUE)
     ON CONFLICT (email) DO UPDATE SET is_admin = TRUE`,
    [adminEmail]
  );
  console.log(`Admin sembrado: ${adminEmail}`);
}

await client.end();
console.log("Esquema aplicado.");
