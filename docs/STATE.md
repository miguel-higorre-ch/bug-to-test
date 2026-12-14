# STATE: Bug-to-Test
Última actualización: 2026-12-14 19:55 BOT por OpenCode

## Resumen
Backend Node.js 20, rediseño UI/UX y README final en inglés implementados. 17 pruebas Vitest y 11 pruebas Playwright pasan; `npm run build`, `npm run lint` y la verificación responsive local están verdes. `docs/TEST-REPORT.md` registra cobertura y bloqueos. `docs/DEPLOY.md` contiene la guía manual verificable. El despliegue AWS sigue pendiente por falta de sesión.

## Hito actual
README final listo para el jurado; pendiente crear recursos AWS y verificar la demo pública.

## Hecho
- Bootstrap de continuidad registrado en `01cb5dc`.
- Contexto AWS registrado en `66c996b`.
- Creados `00-fuente-de-verdad.md`, `01-requirements.md`, `02-design.md`, `03-methodology.md`, `04-demo-script.md` y `05-tasks.md`.
- Frontend scaffold con Tailwind v4, `.env.example`, Vitest, Playwright config, scripts y README base.
- Build verificado: `npm run build` pasó el 2026-12-14 a las 18:06 BOT.
- Implementados `backend/handler.mjs` y `backend/lint.mjs`, con 17 casos Vitest en `backend/lint.test.mjs` y `backend/handler.test.mjs`.
- `npm test` pasó desde `/backend` el 2026-12-14 a las 18:18 BOT y desde la raíz a las 18:19 BOT.
- Slice 1 UI implementado y commit `5af7617`; verificación local con build verde.
- Slice 2 UI implementado y commit `6798f33`; build verde.
- Slice 3 UI implementado y commit `68f9d06`; build verde.
- Slice 4 UI implementado: selector UI/API y botones de los tres ejemplos; `npm run build` pasó el 2026-12-14 a las 18:26 BOT.
- Slice 5 genera `bug-report.md` y `repro.spec.ts` en ZIP local; el recorte de S3 para el MVP está registrado en la fuente de verdad. Build pasó el 2026-12-14 a las 18:29 BOT.
- Slice 6 añade validación de 4000 caracteres, estados de carga, errores genéricos en español, feedback, tabulación por flechas y foco accesible; commit `93f24ad`, build verde.
- Los seis commits de UI se publicaron en `origin/main` el 2026-12-14 a las 18:34 BOT.
- Creada `docs/DEPLOY.md` con comprobaciones para Bedrock, Lambda/IAM, Amplify, seguridad, presupuesto y los tres ejemplos; README enlaza la guía.
- La guía contempla que Node.js 20 ya está deprecated: la consola bloquea create/update, pero AWS CLI permite creación hasta la fecha global de bloqueo indicada por la política actual.
- Playwright smoke: 11/11 pasan con Chromium contra Vite local; la generación usa una respuesta simulada. `BASE_URL` permite apuntar a la URL pública.
- `npm test`: 17/17 pasan; el set cubre las cinco reglas del linter (la regla `await` es un aviso no puntuable), JSON válido, fences y reintento único.
- Los tres ejemplos no se probaron contra Nova 2 Lite ni se validó sintaxis de tests generados: faltan Lambda Function URL y despliegue, por lo que no hay respuestas reales. Ver `docs/TEST-REPORT.md`.
- Rediseño UI/UX completo aplicado desde `docs/improvements/web-ui-improvements.md`: hero, tarjetas UI/API, entrada por descripción o ticket, contexto opcional, ejemplos, progreso honesto y resultados por secciones.
- UI en inglés; prompt de Bedrock y nombres de checks del Quality Gate en inglés; contrato de API y mensajes `400`/`500` sin cambios.
- El contexto opcional (URL, entorno, navegador/dispositivo, error y notas) se compone dentro de `input`; OpenAPI no está soportado y la UI lo declara.
- Resultados con Bug analysis, Expected vs actual, Reproduction steps, Test scenario, script con copiar/descargar, missing info con acción para añadir contexto, readiness derivado y Quality Gate.
- Componentes reutilizables en `src/components`, utilidades en `src/lib` y datos de ejemplos en `src/data`; se eliminó `src/App.css` porque no se importaba.
- `npm run build`, `npm test` (17/17), `npm run lint` y `npm run test:e2e` (11/11) pasan el 2026-12-14 a las 19:40 BOT.
- Verificado sin overflow horizontal en 320, 390, 768 y 1440 px.
- README final en inglés con one-liner, badge de demo pendiente, problema/solución, capturas reales, arquitectura Mermaid, tabla Amplify/Lambda/Bedrock/S3, contrato API, diferenciadores, tres casos de uso, ejecución local, despliegue, limitaciones, trabajo futuro y seguridad.
- Capturas reales en `docs/assets/`: workspace de escritorio y resultado generado; la segunda usa una respuesta simulada y así se declara en el README.

## En progreso
- UI/UX y pruebas locales completas; esperan despliegue/verificación en Amplify con Lambda Function URL real.

## SIGUIENTE PASO EXACTO
Ejecutar `docs/DEPLOY.md`: validar Bedrock, crear rol IAM y Lambda Node.js 20 vía CLI, crear Function URL y Amplify, y registrar URLs públicas verificadas.

## Bloqueos / preguntas
- Lambda, Amplify y rol IAM propios del proyecto están pendientes; no reutilizar código de proyectos anteriores.
- No hay URL pública de demo; no se ha verificado el límite p95 de latencia objetivo.
- Despliegue AWS no ejecutado: recursos aún no existen y esta sesión no dispone de credenciales AWS.
- Se confirmó push a `origin/main`; no fue posible desplegar mediante Amplify porque no hay sesión AWS autenticada ni recursos creados.
- AWS marca Node.js 20 deprecated desde 2026-04-30; la consola ya no permite crear/actualizar con ese runtime. AWS CLI todavía permite crear hasta el bloqueo programado para 2027-07-29. Planificar migración tras el hackathon según `docs/DEPLOY.md`.
- OpenAPI no se implementó: requiere que el backend obtenga y procese la especificación; añadirlo rompería el alcance del contrato actual. La UI lo comunica y permite pegar la operación como texto.

## Despliegue manual de Lambda (pendiente)

Seguir [docs/DEPLOY.md](DEPLOY.md). Resumen: `/backend` → `npm ci --omit=dev` → empaquetar `handler.mjs`, `lint.mjs`, manifiestos y `node_modules/`; crear el rol con `AWSLambdaBasicExecutionRole` más `bedrock:InvokeModel` mínimo; usar AWS CLI para crear la función Node.js 20 (runtime deprecated y bloqueado desde consola); configurar `MODEL_ID`; crear Function URL auth NONE/CORS limitado y luego enlazar Amplify.

## URLs y recursos (sin secretos)
- Repo: https://github.com/miguel-higorre-ch/bug-to-test
- Amplify: por crear.
- Lambda Function URL: por crear.

## Guía de despliegue

- Procedimiento manual: `docs/DEPLOY.md`.
- Modelo probado por Miguel: `amazon.nova-2-lite-v1:0`; URL Amplify y Function URL pendientes.

## Log de relevo
- 2026-12-14 18:35 BOT | Codex | Publicó los seis commits de UI en `origin/main`; AWS no está autenticado y faltan recursos | Crear Lambda/Amplify, configurar VITE_API_URL y verificar demo pública.
- 2026-12-14 18:44 BOT | Codex | Redactó guía manual de despliegue y verificación; añadió la ruta AWS CLI por deprecación de Node.js 20; AWS sigue sin sesión | Ejecutar `docs/DEPLOY.md` con Miguel y registrar URLs reales tras el despliegue.
- 2026-12-14 18:58 BOT | Codex | Verificó 17/17 Vitest y 4/4 Playwright locales; añadió `e2e/smoke.spec.ts` y `docs/TEST-REPORT.md`; las respuestas reales del modelo no están disponibles sin Lambda URL | Desplegar según `docs/DEPLOY.md`, ejecutar los tres ejemplos y validar sintaxis y Quality Gate de cada respuesta real.
- 2026-12-14 19:20 BOT | Codex | Aplicó el rediseño de interfaz acotado al flujo y API existentes; build verde; actualizó README | Desplegar UI en Amplify y revisar visualmente la URL pública cuando se creen los recursos AWS.
- 2026-12-14 19:40 BOT | OpenCode | Aplicó el rediseño completo de `docs/improvements/web-ui-improvements.md`: UI y salida en inglés, entrada por descripción o ticket, contexto opcional compuesto en `input`, resultados por secciones, readiness y 11 E2E verdes; OpenAPI queda fuera de alcance | Desplegar según `docs/DEPLOY.md` y probar los tres ejemplos contra Bedrock.
- 2026-12-14 19:55 BOT | OpenCode | Publicó el README final en inglés con capturas, arquitectura Mermaid, tabla de servicios AWS, tres casos de uso, guía local/deploy, limitaciones honestas y seguridad; documentos internos siguen en español | Crear Lambda/Amplify, reemplazar el placeholder de demo y ejecutar los tres ejemplos reales.
