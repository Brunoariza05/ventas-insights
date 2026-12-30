# Ventas Insights: objetivo

## Qué es
Sistema que registra ventas de un negocio ficticio de decoración, las guarda en PostgreSQL, ofrece reportes mediante una API REST, las muestra en un dashboard de Power BI y genera un informe semanal escrito con IA.

## Problema que resuelve
Un negocio pequeño suele tener sus ventas dispersas y no puede ver rápido cómo le va. Este sistema ordena los datos y entrega reportes y un resumen en lenguaje natural.

## Alcance
**Incluye:** API REST, base de datos, reportes, dashboard, informe con IA, tests automatizados, integración continua, documentación y despliegue en la nube.

**No incluye:** front-end web, pagos, login de usuarios ni datos reales (todo es inventado).

## Stack
Node.js, TypeScript, Express, PostgreSQL (Docker), Jest y Supertest, Swagger (OpenAPI), GitHub Actions, Power BI, API de IA y AWS.

## Forma de trabajo (SDD)
Primero se escribe la especificación, después el código y los tests. Cada commit cita el requisito que implementa (por ejemplo, RF-03).