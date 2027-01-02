import request from "supertest";
import { crearApp } from "../src/app";
import { pool } from "../src/db/pool";
import { prepararBase, cargarProductos, vaciarTodo } from "./helpers";

const app = crearApp();

beforeAll(prepararBase);
afterAll(() => pool.end());

describe("RF-01 Listar productos", () => {
  it("devuelve 200 y la lista con id, nombre, categoría y precio", async () => {
    await cargarProductos();
    const res = await request(app).get("/productos");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.body[0]).toEqual({
      id: 1,
      nombre: "Almohadón nórdico",
      categoria: "Living",
      precio: 10000,
    });
  });

  it("devuelve 200 y una lista vacía si no hay productos", async () => {
    await vaciarTodo();
    const res = await request(app).get("/productos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});