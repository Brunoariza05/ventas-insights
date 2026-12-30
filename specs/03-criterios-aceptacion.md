# Criterios de aceptación

Formato: **Dado** (situación inicial), **cuando** (acción), **entonces** (resultado esperado).

## RF-01 Listar productos
- Dado que hay productos cargados, cuando hago `GET /productos`, entonces recibo 200 y una lista con id, nombre, categoría y precio.
- Dado que no hay productos, cuando hago `GET /productos`, entonces recibo 200 y una lista vacía.

## RF-02 Registrar venta
- Dado un producto existente, cuando envío una venta con cantidad 2, entonces recibo 201 y la venta queda guardada con su detalle y el precio unitario del producto.
- Dado un ítem con cantidad 0, cuando envío la venta, entonces recibo 400.
- Dado un producto inexistente, cuando envío la venta, entonces recibo 404.
- Dado una venta sin ítems, cuando la envío, entonces recibo 400.

## RF-03 Ventas por mes
- Dado que hay ventas en distintos meses, cuando hago `GET /reportes/ventas-por-mes`, entonces recibo 200 y un elemento por mes con total y cantidad, ordenado por mes.
- Dado que no hay ventas, cuando hago la consulta, entonces recibo 200 y una lista vacía.

## RF-04 Productos más vendidos
- Dado que hay ventas, cuando hago `GET /reportes/top-productos?limite=3`, entonces recibo 3 productos ordenados de mayor a menor cantidad vendida.
- Dado que no envío `limite`, cuando hago la consulta, entonces recibo como máximo 5 productos.
- Dado un `limite` inválido (0 o texto), cuando hago la consulta, entonces recibo 400.

## RF-05 Informe semanal con IA
- Dado que hay ventas en los últimos 7 días, cuando ejecuto el script, entonces se genera un archivo con el informe, que menciona el total vendido y el producto más vendido.
- Dado que no hubo ventas en la semana, cuando ejecuto el script, entonces el informe indica que no hubo ventas y el script no falla.
- Dado que falla la llamada a la IA, cuando ejecuto el script, entonces termina con un mensaje de error claro y sin dejar un archivo incompleto.

## RNF-01 Documentación
- Dado que la API está levantada, cuando abro `/docs`, entonces recibo 200 y veo la documentación de los endpoints.