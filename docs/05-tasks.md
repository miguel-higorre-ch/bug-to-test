Leyenda: `[ ]` pendiente, `[~]` en progreso, `[x]` hecho, `[!]` bloqueado.

| Estado | Prioridad | Requisito | Tarea | Est. min | Bloque BOT |
|---|---|---|---|---:|---|
| [x] | **P0** | RF-01, RNF-05 | Slice 1 UI→Lambda: textarea, POST a `VITE_API_URL` y respuesta cruda implementados y desplegados en Amplify con URL pública | 15 | 18:20–18:35 |
| [x] | P0 | RF-01 | Slice 2 UI implementado: resultado estructurado por secciones, test resaltado/copiar y preguntas faltantes; desplegado | 30 | 18:35–19:05 |
| [x] | P0 | RF-04 | Slice 3 implementado: badge del Quality Gate y checks expandibles; desplegado | 15 | 19:05–19:20 |
| [x] | P0 | RF-05 | Slice 4 implementado: selector UI/API y tres ejemplos precargados; desplegado | 15 | 19:20–19:35 |
| [x] | P1 | RF-06 | Slice 5 implementado: ZIP local con `bug-report.md` y `repro.spec.ts`; desplegado | 15 | 19:35–19:50 |
| [x] | P0 | RF-02, RF-07, RNF-02, RNF-03 | Slice 6 implementado: validación, carga, errores, contador, responsive y accesibilidad; desplegado | 10 | 19:50–20:00 |
| [x] | P0 | — | Scaffold Vite + React + TypeScript + Tailwind, backend ESM, Vitest, scripts, `.env.example` y README | — | 18:01–18:07 |
| [x] | P0 | RNF-04, RNF-05 | Crear `docs/DEPLOY.md` con pasos verificables para Bedrock, IAM/Lambda, Amplify, seguridad, presupuesto y smoke final | — | 18:37–18:42 |
| [x] | P0 | RF-04, RF-07 | Unitarias y smoke local completados; demo pública verificada con los tres ejemplos contra el modelo real y sintaxis validada; carrito 3/4 (Draft), API 4/4, móvil 4/4/3/4 | 40 | 20:40–21:20 |
| [x] | P0 | RNF-04, RNF-05, RNF-06 | Verificación de deploy público y revisión de seguridad final: Amplify, Lambda, CORS restringido, presupuesto y README con URL viva | 40 | 21:20–22:00 |
| [x] | P0 | Entregables | Crear `docs/SUBMISSION-CHECKLIST.md` con las ocho verificaciones de envío y ajustar `docs/04-demo-script.md` con tiempos por sección y frases literales | 10 | 21:25–21:35 |
| [ ] | P0 | — | Grabar video de demo de 4 minutos con `docs/04-demo-script.md` (máximo 5:00) | 30 | 22:00–22:30 |
| [ ] | P0 | — | Subir video, verificar el enlace sin sesión y completar el envío con `docs/SUBMISSION-CHECKLIST.md` | 60 | 22:30–23:30 |
| [ ] | P0 | — | Reserva para bloqueos críticos; no añadir funciones | 29 | 23:30–23:59 |

## Pruebas SDET

| Estado | Prioridad | Requisito | Tarea | Est. min | Bloque BOT |
|---|---|---|---|---:|---|
| [x] | P0 | RF-04, RF-07 | Verificar cobertura Vitest de las cinco reglas y parseo; añadir smoke Playwright local; documentar resultados | 40 | 18:44–18:58 |
| [x] | P0 | RF-04, RF-07 | Ejecutar los tres ejemplos contra Bedrock desplegado, anotar cada Quality Gate y validar sintaxis del test generado | — | 3/3 en vivo; tests válidos |
| [x] | P1 | UI | Aplicar jerarquía visual, tarjetas accesibles UI/API, ejemplos visuales, estado de borrador y README actualizado | 30 | 19:00–19:20 |
| [x] | P1 | UI/UX | Aplicar rediseño completo de `docs/improvements/web-ui-improvements.md`: UI en inglés, componentes reutilizables, entrada por ticket, contexto opcional, progreso honesto, resultados por secciones y readiness | 40 | 19:20–19:40 |
| [x] | P0 | UI, RF-08 | Actualizar smoke Playwright a la UI inglesa y añadir casos de modo persistente, validación vacía, URL inválida, ticket/contexto, copiar/descargar y resultados | 25 | 19:30–19:40 |
| [x] | P0 | Entregables | README final en inglés con capturas, arquitectura Mermaid, tabla de servicios AWS, tres casos de uso, guía local/deploy, limitaciones y seguridad | 20 | 19:40–19:55 |
| [x] | P0 | RNF-04, RNF-05 | Desplegar rol IAM, Lambda Node.js 22 con `us.amazon.nova-2-lite-v1:0`, Function URL, CORS, Amplify y presupuesto de $10/mes | 60 | 20:15–21:15 |
