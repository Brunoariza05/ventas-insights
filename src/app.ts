import express, { Request, Response, NextFunction } from "express";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";
import { productosRouter } from "./routes/productos";
import { ventasRouter } from "./routes/ventas";
import { reportesRouter } from "./routes/reportes";

export function crearApp() {
  const app = express();
  app.use(express.json());

  const documento = parse(readFileSync(join(process.cwd(), "openapi.yaml"), "utf8"));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(documento));

  app.use("/productos", productosRouter);
  app.use("/ventas", ventasRouter);
  app.use("/reportes", reportesRouter);

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    res.status(500).json({ error: "Error interno del servidor" });
  });

  return app;
}