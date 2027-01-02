import request from "supertest";
import { crearApp } from "../src/app";
import { pool } from "../src/db/pool";
import { prepararBase, cargarProductos } from "./helpers";

const app = crearApp();

beforeAll(prepararBase);
beforeEach(cargarProductos);
afterAll(() => pool.end());

async function contarVentas(): Promise<number> {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM ventas");
  return rows[0].n;
}

describe("RF-02 Registrar venta", () => {
  it("crea la venta (201) con su detalle y el precio unitario del producto", async () => {
    const res = await request(app)
      .post("/ventas")
      .send({ items: [{ productoId: 1, cantidad: 2 }] });

    expect(res.status).toBe(201);
    expect(res.body.total).toBe(20000);

    const { rows } = await pool.query(
      "SELECT producto_id, cantidad, precio_unitario::float AS precio_unitario FROM detalle_venta WHERE venta_id = $1",
      [res.body.id]
    );
    expect(rows).toEqual([{ producto_id: 1, cantidad: 2, precio_unitario: 10000 }]);
  });

  it("responde 400 si la cantidad es 0", async () => {
    const res = await request(app)
      .post("/ventas")
      .send({ items: [{ productoId: 1, cantidad: 0 }] });
    expect(res.status).toBe(400);
    expect(await contarVentas()).toBe(0);
  });

  it("responde 404 si el producto no existe y no guarda nada", async () => {
    const res = await request(app)
      .post("/ventas")
      .send({ items: [{ productoId: 9999, cantidad: 1 }] });
    expect(res.status).toBe(404);
    expect(await contarVentas()).toBe(0);
  });

  it("responde 400 si la venta no tiene ítems", async () => {
    const res = await request(app).post("/ventas").send({ items: [] });
    expect(res.status).toBe(400);
  });
});