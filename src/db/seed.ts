import "dotenv/config";
import { Client } from "pg";
import { faker } from "@faker-js/faker";

const CATALOGO = [
  { categoria: "Living", items: ["Almohadón", "Manta", "Florero", "Espejo", "Mesa ratona", "Alfombra"] },
  { categoria: "Dormitorio", items: ["Juego de sábanas", "Acolchado", "Lámpara de mesa", "Cortina", "Cuadro"] },
  { categoria: "Cocina", items: ["Set de tazas", "Bandeja", "Frutero", "Individual", "Repasador"] },
  { categoria: "Baño", items: ["Toallón", "Set de baño", "Organizador", "Cesto"] },
  { categoria: "Iluminación", items: ["Lámpara colgante", "Velador", "Guirnalda de luces", "Farol"] },
];
const ESTILOS = ["nórdico", "rústico", "moderno", "clásico", "minimalista"];
const CANTIDAD_VENTAS = 300;

async function sembrar(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL en el .env");

  faker.seed(42);
  const client = new Client({ connectionString: url });
  await client.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      "TRUNCATE detalle_venta, ventas, productos RESTART IDENTITY CASCADE"
    );

    const productos: { id: number; precio: number }[] = [];
    for (const { categoria, items } of CATALOGO) {
      for (const item of items) {
        const nombre = `${item} ${faker.helpers.arrayElement(ESTILOS)}`;
        const precio = faker.number.int({ min: 5000, max: 120000 });
        const res = await client.query(
          "INSERT INTO productos (nombre, categoria, precio) VALUES ($1, $2, $3) RETURNING id",
          [nombre, categoria, precio]
        );
        productos.push({ id: res.rows[0].id, precio });
      }
    }

    const hoy = new Date();
    const haceUnAnio = new Date();
    haceUnAnio.setFullYear(hoy.getFullYear() - 1);

    for (let i = 0; i < CANTIDAD_VENTAS; i++) {
      const fecha = faker.date.between({ from: haceUnAnio, to: hoy });
      const venta = await client.query(
        "INSERT INTO ventas (fecha) VALUES ($1) RETURNING id",
        [fecha]
      );
      const ventaId = venta.rows[0].id;

      const cantidadItems = faker.number.int({ min: 1, max: 4 });
      const elegidos = faker.helpers.arrayElements(productos, cantidadItems);
      for (const p of elegidos) {
        await client.query(
          "INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)",
          [ventaId, p.id, faker.number.int({ min: 1, max: 3 }), p.precio]
        );
      }
    }

    await client.query("COMMIT");
    console.log(`Listo: ${productos.length} productos y ${CANTIDAD_VENTAS} ventas de prueba`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

sembrar().catch((error) => {
  console.error("Error al sembrar datos:", error);
  process.exit(1);
});