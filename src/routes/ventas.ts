import { Router } from "express";
import { pool } from "../db/pool";

export const ventasRouter = Router();

interface ItemVenta {
  productoId: number;
  cantidad: number;
}

function itemsValidos(items: unknown): items is ItemVenta[] {
  return (
    Array.isArray(items) &&
    items.length > 0 &&
    items.every(
      (i) =>
        Number.isInteger(i?.productoId) &&
        Number.isInteger(i?.cantidad) &&
        i.cantidad > 0
    )
  );
}

ventasRouter.post("/", async (req, res) => {
  const { items } = req.body ?? {};
  if (!itemsValidos(items)) {
    res.status(400).json({
      error: "La venta necesita al menos un ítem con productoId y cantidad entera mayor a 0",
    });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const ids = items.map((i) => i.productoId);
    const { rows: productos } = await client.query(
      "SELECT id, precio::float AS precio FROM productos WHERE id = ANY($1::int[])",
      [ids]
    );
    const precios = new Map<number, number>(productos.map((p) => [p.id, p.precio]));

    const faltante = items.find((i) => !precios.has(i.productoId));
    if (faltante) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: `No existe el producto ${faltante.productoId}` });
      return;
    }

    const venta = await client.query(
      "INSERT INTO ventas DEFAULT VALUES RETURNING id, fecha"
    );
    const ventaId: number = venta.rows[0].id;

    let total = 0;
    for (const i of items) {
      const precio = precios.get(i.productoId)!;
      await client.query(
        "INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)",
        [ventaId, i.productoId, i.cantidad, precio]
      );
      total += precio * i.cantidad;
    }

    await client.query("COMMIT");
    res.status(201).json({
      id: ventaId,
      fecha: venta.rows[0].fecha,
      total: Math.round(total * 100) / 100,
      items: items.map((i) => ({
        productoId: i.productoId,
        cantidad: i.cantidad,
        precioUnitario: precios.get(i.productoId),
      })),
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
});