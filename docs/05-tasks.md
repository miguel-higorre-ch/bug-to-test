Leyenda: `[ ]` pendiente, `[~]` en progreso, `[x]` hecho, `[!]` bloqueado.

| Estado | Prioridad | Requisito | Tarea | Est. min | Bloque BOT |
|---|---|---|---|---:|---|
| [!] | **P0** | RF-01, RNF-05 | Slice 1 UI→Lambda: textarea, POST a `VITE_API_URL` y respuesta cruda implementados; pendiente deploy y URL pública (sin remoto ni sesión AWS) | 15 | 18:20–18:35 |
| [!] | P0 | RF-01 | Slice 2 UI implementado: tabs, reporte estructurado, test resaltado/copiar y preguntas faltantes; pendiente deploy público | 30 | 18:35–19:05 |
| [!] | P0 | RF-04 | Slice 3 implementado: badge del Quality Gate y checks expandibles; pendiente deploy público | 15 | 19:05–19:20 |
| [!] | P0 | RF-05 | Slice 4 implementado: selector UI/API y tres ejemplos precargados; pendiente deploy público | 15 | 19:20–19:35 |
| [ ] | P1 | RF-06 | Slice 5: ZIP descargable; elegir generación local o URL de S3 según contrato vigente | 15 | 19:35–19:50 |
| [ ] | P0 | RF-02, RF-07, RNF-02, RNF-03 | Slice 6: robustez, contador, errores, responsive y accesibilidad | 10 | 19:50–20:00 |
| [x] | P0 | — | Scaffold Vite + React + TypeScript + Tailwind, backend ESM, Vitest, scripts, `.env.example` y README | — | 18:01–18:07 |
| [ ] | **P0** | RF-01, RNF-05 | Slice 1 hello end-to-end: React llama a Function URL, Lambda invoca Bedrock y la URL pública muestra respuesta | 30 | 18:00–18:30 |
| [x] | P0 | RF-02, RF-03, RF-04 | Implementar handler, prompt, parseo con un reintento, Quality Gate puntuable 4/4 y tests Vitest | 40 | 18:30–19:10 |
| [ ] | P0 | RF-01, RF-05, RF-07 | Mostrar resultado, modos UI/API, tres ejemplos, estados de carga y error | 30 | 19:10–19:40 |
| [ ] | P0 | RF-01, RNF-02, RNF-03 | Smoke E2E y estabilización antes de congelamiento | 20 | 19:40–20:00 |
| [!] | P1 | RF-06, RNF-04 | Resolver en fuente de verdad cómo entregar URL prefirmada; después crear bucket privado y flujo de ZIP | 40 | 20:00–20:40 |
| [ ] | P0 | RF-04, RF-07 | Vitest para linter/parseo; Playwright smoke y verificación manual de tres ejemplos | 40 | 20:40–21:20 |
| [ ] | P0 | RNF-04, RNF-05, RNF-06 | README, revisión de seguridad y verificación de deploy público | 40 | 21:20–22:00 |
| [ ] | P0 | — | Grabar video de demo de 4 minutos | 30 | 22:00–22:30 |
| [ ] | P0 | — | Subir video, probar enlaces y completar envío | 60 | 22:30–23:30 |
| [ ] | P0 | — | Reserva para bloqueos críticos; no añadir funciones | 29 | 23:30–23:59 |
