import { Router } from "express";
import { pool } from "../db/pool";

export const reportesRouter = Router();

// RF-03: ventas por mes
reportesRouter.get("/ventas-por-mes", async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT to_char(date_trunc('month', v.fecha), 'YYYY-MM') AS mes,
           ROUND(SUM(d.cantidad * d.precio_unitario), 2)::float AS total,
           COUNT(DISTINCT v.id)::int AS cantidad_ventas
    FROM ventas v
    JOIN detalle_venta d ON d.venta_id = v.id
    GROUP BY 1
    ORDER BY 1
  `);
  res.status(200).json(rows);
});

// RF-04: productos más vendidos
reportesRouter.get("/top-productos", async (req, res) => {
  let limite = 5;
  if (req.query.limite !== undefined) {
    limite = Number(req.query.limite);
    if (!Number.isInteger(limite) || limite <= 0) {
      res.status(400).json({ error: "limite debe ser un entero mayor a 0" });
      return;
    }
  }

  const { rows } = await pool.query(
    `SELECT p.id, p.nombre, p.categoria,
            SUM(d.cantidad)::int AS cantidad_vendida
     FROM detalle_venta d
     JOIN productos p ON p.id = d.producto_id
     GROUP BY p.id
     ORDER BY cantidad_vendida DESC, p.id
     LIMIT $1`,
    [limite]
  );
  res.status(200).json(rows);
});