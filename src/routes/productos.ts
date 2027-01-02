import { Router } from "express";
import { pool } from "../db/pool";

export const productosRouter = Router();

productosRouter.get("/", async (_req, res) => {
  const { rows } = await pool.query(
    "SELECT id, nombre, categoria, precio::float AS precio FROM productos ORDER BY id"
  );
  res.status(200).json(rows);
});