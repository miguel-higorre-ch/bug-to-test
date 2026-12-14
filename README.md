# Bug-to-Test

Convierte una descripción de bug en un reporte y una prueba Playwright ejecutable: **el bug nace con un test ejecutable**.

## Problema

Los reportes de bugs suelen omitir pasos y contexto, lo que dificulta reproducirlos. Bug-to-Test busca entregar a desarrollo y QA una prueba verificable junto con la información faltante.

## Demo

URL pública pendiente de despliegue.

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> A[React + Vite + TypeScript + Tailwind<br/>AWS Amplify]
  A -->|POST /generate| L[Lambda Node.js 20<br/>Function URL]
  L -->|Converse API| B[Amazon Bedrock<br/>Nova 2 Lite]
```

## Cómo correr

Requiere Node.js y npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Configura `VITE_API_URL` en `.env` cuando exista la Function URL. Para compilar y ejecutar las verificaciones configuradas:

```bash
npm run build
npm test
npm run test:e2e
```

`npm run test:e2e` inicia Vite automáticamente en `http://127.0.0.1:4173` (salvo que se defina `BASE_URL`) e inyecta un `VITE_API_URL` ficticio; el spec intercepta `/generate` con una respuesta simulada y no llama a Bedrock. La API usa `MODEL_ID` en Lambda; no guardes secretos en archivos versionados.

## Interfaz

La UI está en inglés y sigue el brief de `docs/improvements/web-ui-improvements.md`. Permite:

- Elegir entre pruebas de interfaz web y API con tarjetas seleccionables.
- Describir el bug en lenguaje natural o pegar un ticket/reporte existente.
- Añadir contexto opcional: URL de la aplicación, entorno, navegador/dispositivo, mensaje de error y notas técnicas. Estos datos se componen dentro de `input` sin cambiar el contrato de API.
- Cargar tres escenarios de ejemplo sin ejecutar la generación automáticamente.
- Ver el resultado por secciones: análisis del bug, esperado vs actual, pasos de reproducción, escenario de prueba, script con copiar/descargar, información faltante, readiness y Quality Gate.
- Descargar un `.zip` local con `bug-report.md` y `repro.spec.ts`.

La importación de especificaciones OpenAPI no está soportada por el backend actual; la UI lo indica y sugiere pegar los detalles de la operación. El script generado se presenta como borrador: la app no afirma que se haya ejecutado.

Guía de despliegue manual: [docs/DEPLOY.md](docs/DEPLOY.md).

## Servicios AWS usados

| Servicio | Uso previsto |
|---|---|
| AWS Amplify | Hosting del frontend |
| AWS Lambda | API Node.js 20 mediante Function URL |
| Amazon Bedrock | Converse API con Nova 2 Lite |
| Navegador | Generación local del ZIP con el reporte y el test |

Los recursos de este proyecto están pendientes de creación.

## Ejemplos

- **Shopping cart total:** el total no se recalcula al poner la cantidad en cero.
- **Unexpected API error:** `GET /users` devuelve 500 cuando se espera 200.
- **Mobile save button:** en móvil, «Save» no responde con el campo requerido vacío.
