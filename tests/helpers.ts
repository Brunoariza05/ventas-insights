import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "../src/db/pool";

export async function prepararBase(): Promise<void> {
  if (!process.env.TEST_DATABASE_URL) {
    throw new Error("Falta TEST_DATABASE_URL en el .env");
  }
  const schema = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
  await pool.query(schema);
}

export async function vaciarTodo(): Promise<void> {
  await pool.query(
    "TRUNCATE detalle_venta, ventas, productos RESTART IDENTITY CASCADE"
  );
}

export async function cargarProductos(): Promise<void> {
  await vaciarTodo();
  await pool.query(`
    INSERT INTO productos (nombre, categoria, precio) VALUES
      ('Almohadón nórdico', 'Living', 10000),
      ('Manta rústica', 'Living', 25000),
      ('Velador moderno', 'Iluminación', 40000)
  `);
}

export async function cargarVentas(): Promise<void> {
  await cargarProductos();
  await pool.query(
    `INSERT INTO ventas (fecha) VALUES ('2026-01-10'), ('2026-01-20'), ('2026-02-05')`
  );
  await pool.query(`
    INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario) VALUES
      (1, 1, 2, 10000), (1, 2, 1, 25000), (2, 1, 1, 10000), (3, 3, 1, 40000)
  `);
}