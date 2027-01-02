import request from "supertest";
import { crearApp } from "../src/app";

const app = crearApp();

describe("RNF-01 Documentación", () => {
  it("GET /docs/ responde 200 y muestra Swagger UI", async () => {
    const res = await request(app).get("/docs/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("swagger-ui");
  });
});