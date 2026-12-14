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

El smoke E2E usa Playwright y requiere Vite activo en otra terminal (por defecto `http://127.0.0.1:4173`); puedes apuntarlo a otro entorno con `BASE_URL`. La API usa `MODEL_ID` en Lambda; no guardes secretos en archivos versionados.

## Interfaz

La pantalla permite elegir pruebas de interfaz o API, cargar uno de los tres escenarios de ejemplo y describir el bug en lenguaje natural. El resultado muestra el reporte, el test generado y la información pendiente. El código se presenta como borrador y no se afirma que haya sido ejecutado.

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

- Total del carrito negativo al quitar un artículo con descuento.
- `POST /users` devuelve 500 en vez de 409 cuando el correo ya existe.
- En móvil, el botón «Guardar» no responde con un campo requerido vacío.
