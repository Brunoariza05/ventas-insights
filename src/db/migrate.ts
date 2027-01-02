import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

async function migrar(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL en el .env");

  const sql = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await client.query(sql);
    console.log("Tablas creadas correctamente");
  } finally {
    await client.end();
  }
}

migrar().catch((error) => {
  console.error("Error al migrar:", error);
  process.exit(1);
});