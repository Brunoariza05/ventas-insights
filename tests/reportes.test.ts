import request from "supertest";
import { crearApp } from "../src/app";
import { pool } from "../src/db/pool";
import { prepararBase, cargarVentas, vaciarTodo } from "./helpers";

const app = crearApp();

beforeAll(prepararBase);
afterAll(() => pool.end());

describe("RF-03 Ventas por mes", () => {
  it("devuelve un elemento por mes con total y cantidad, ordenado", async () => {
    await cargarVentas();
    const res = await request(app).get("/reportes/ventas-por-mes");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { mes: "2026-01", total: 55000, cantidad_ventas: 2 },
      { mes: "2026-02", total: 40000, cantidad_ventas: 1 },
    ]);
  });

  it("devuelve 200 y lista vacía si no hay ventas", async () => {
    await vaciarTodo();
    const res = await request(app).get("/reportes/ventas-por-mes");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("RF-04 Productos más vendidos", () => {
  beforeEach(cargarVentas);

  it("con limite=3 devuelve 3 productos de mayor a menor cantidad vendida", async () => {
    const res = await request(app).get("/reportes/top-productos?limite=3");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.body[0].nombre).toBe("Almohadón nórdico");
    expect(res.body.map((p: { cantidad_vendida: number }) => p.cantidad_vendida)).toEqual([3, 1, 1]);
  });

  it("sin limite devuelve como máximo 5 productos", async () => {
    await pool.query(
      "INSERT INTO productos (nombre, categoria, precio) SELECT 'Extra ' || g, 'Varios', 1000 FROM generate_series(1, 4) g"
    );
    await pool.query(
      "INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario) SELECT 1, id, 1, precio FROM productos WHERE id > 3"
    );
    const res = await request(app).get("/reportes/top-productos");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(5);
  });

  it.each(["0", "abc"])("con limite=%s responde 400", async (limite) => {
    const res = await request(app).get(`/reportes/top-productos?limite=${limite}`);
    expect(res.status).toBe(400);
  });
});