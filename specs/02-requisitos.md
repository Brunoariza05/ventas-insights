# Requisitos

## Requisitos funcionales
- **RF-01 Listar productos:** `GET /productos` devuelve los productos con id, nombre, categoría y precio.
- **RF-02 Registrar venta:** `POST /ventas` recibe una lista de ítems (producto y cantidad) y guarda la venta con su detalle, usando el precio actual del producto.
- **RF-03 Ventas por mes:** `GET /reportes/ventas-por-mes` devuelve, por cada mes, el total vendido y la cantidad de ventas.
- **RF-04 Productos más vendidos:** `GET /reportes/top-productos?limite=N` devuelve los N productos más vendidos por cantidad (5 por defecto).
- **RF-05 Informe semanal con IA:** un script calcula con SQL las métricas de los últimos 7 días, se las envía a un modelo de IA y guarda el informe redactado en un archivo.

## Requisitos no funcionales
- **RNF-01:** La API está documentada con Swagger en `/docs`.
- **RNF-02:** Cada criterio de aceptación tiene al menos un test automatizado (Jest y Supertest).
- **RNF-03:** Los tests se ejecutan automáticamente en cada push (GitHub Actions).
- **RNF-04:** La base de datos se levanta con un solo comando mediante Docker.
- **RNF-05:** Las claves y variables sensibles no se suben al repositorio.
- **RNF-06:** Todos los datos son inventados.
- **RNF-07:** La API queda desplegada en AWS.