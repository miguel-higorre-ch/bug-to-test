# STATE: Bug-to-Test
Última actualización: 2026-12-14 20:25 BOT por OpenCode

## Resumen
Backend Node.js 22, rediseño UI/UX y README final en inglés implementados. 17 pruebas Vitest y 11 pruebas Playwright pasan; `npm run build`, `npm run lint` y la verificación responsive local están verdes. La sesión AWS CLI está autenticada en `us-east-1`; el rol IAM, Lambda Node.js 22 y Function URL están creados. Bedrock respondió `BEDROK_OK` con el inference profile y la Function URL devolvió `400` para entrada inválida y `200` con Quality Gate 4/4 para una generación real. Falta Amplify y el presupuesto.

## Hito actual
API desplegada y validada; pendiente publicar la UI en Amplify, restringir CORS, configurar el budget y verificar la demo pública.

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
- La guía se actualizó a Node.js 22 y al inference profile `us.amazon.nova-2-lite-v1:0`, después de que el ID base fuera rechazado para on-demand.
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
- Para el despliegue se migró Lambda a Node.js 22 y se fijó `MODEL_ID=us.amazon.nova-2-lite-v1:0`; el ID base fue rechazado para on-demand y el inference profile respondió `BEDROK_OK` en `us-east-1`.
- Verificado que `bug-to-test-lambda-role`, `bug-to-test-api` y la app Amplify `bug-to-test` no existían antes de crearlos.
- Creado `bug-to-test-lambda-role` con `AWSLambdaBasicExecutionRole` y política inline `bedrock:InvokeModel` para el inference profile y los modelos de `us-east-1`, `us-east-2` y `us-west-2`.
- Empaquetado `backend/` con dependencias de producción y creada `bug-to-test-api` con runtime `nodejs22.x`, handler `handler.handler`, timeout 60 s, memoria 512 MB y `MODEL_ID=us.amazon.nova-2-lite-v1:0`.
- Creada Function URL auth NONE y ambas declaraciones de invocación pública; la Function URL respondió `400 {"error":"Entrada inválida"}` y `200` con título, severidad, Quality Gate 4/4, 5 checks, 3 missing_info y test de 19 líneas en una invocación real a Bedrock.

## En progreso
- Publicar la UI en Amplify con GitHub App; después configurar `VITE_API_URL`, restringir CORS y verificar la demo.

## SIGUIENTE PASO EXACTO
Miguel debe autorizar la GitHub App de Amplify y crear la app `bug-to-test` para el repo `miguel-higorre-ch/bug-to-test`, rama `main`; luego configurar `VITE_API_URL` con la Function URL, desplegar, restringir CORS al dominio Amplify y verificar los tres ejemplos.

## Bloqueos / preguntas
- Lambda, Amplify y rol IAM propios del proyecto están en creación; no reutilizar código de proyectos anteriores.
- No hay URL pública de demo todavía; no se ha verificado el límite p95 de latencia objetivo.
- La app Amplify requiere que Miguel autorice la GitHub App en la consola; no se usará un token en el chat.
- Falta el correo de alertas para crear el presupuesto AWS de $10/mes.
- OpenAPI no se implementó: requiere que el backend obtenga y procese la especificación; añadirlo rompería el alcance del contrato actual. La UI lo comunica y permite pegar la operación como texto.

## Despliegue manual de Lambda (pendiente)

Seguir [docs/DEPLOY.md](DEPLOY.md). Resumen: `/backend` → `npm ci --omit=dev` → empaquetar `handler.mjs`, `lint.mjs`, manifiestos y `node_modules/`; crear el rol `bug-to-test-lambda-role` con `AWSLambdaBasicExecutionRole` más `bedrock:InvokeModel` sobre el inference profile y sus modelos; crear `bug-to-test-api` con `nodejs22.x` y `MODEL_ID=us.amazon.nova-2-lite-v1:0`; crear Function URL auth NONE/CORS limitado y luego enlazar Amplify.

## URLs y recursos (sin secretos)
- Repo: https://github.com/miguel-higorre-ch/bug-to-test
- Amplify: por crear.
- Lambda Function URL: por crear.

## Guía de despliegue

- Procedimiento manual: `docs/DEPLOY.md`.
- Modelo validado: `us.amazon.nova-2-lite-v1:0` (inference profile); URL Amplify y Function URL pendientes.

## Log de relevo
- 2026-12-14 18:35 BOT | Codex | Publicó los seis commits de UI en `origin/main`; AWS no está autenticado y faltan recursos | Crear Lambda/Amplify, configurar VITE_API_URL y verificar demo pública.
- 2026-12-14 18:44 BOT | Codex | Redactó guía manual de despliegue y verificación; añadió la ruta AWS CLI por deprecación de Node.js 20; AWS sigue sin sesión | Ejecutar `docs/DEPLOY.md` con Miguel y registrar URLs reales tras el despliegue.
- 2026-12-14 18:58 BOT | Codex | Verificó 17/17 Vitest y 4/4 Playwright locales; añadió `e2e/smoke.spec.ts` y `docs/TEST-REPORT.md`; las respuestas reales del modelo no están disponibles sin Lambda URL | Desplegar según `docs/DEPLOY.md`, ejecutar los tres ejemplos y validar sintaxis y Quality Gate de cada respuesta real.
- 2026-12-14 19:20 BOT | Codex | Aplicó el rediseño de interfaz acotado al flujo y API existentes; build verde; actualizó README | Desplegar UI en Amplify y revisar visualmente la URL pública cuando se creen los recursos AWS.
- 2026-12-14 19:40 BOT | OpenCode | Aplicó el rediseño completo de `docs/improvements/web-ui-improvements.md`: UI y salida en inglés, entrada por descripción o ticket, contexto opcional compuesto en `input`, resultados por secciones, readiness y 11 E2E verdes; OpenAPI queda fuera de alcance | Desplegar según `docs/DEPLOY.md` y probar los tres ejemplos contra Bedrock.
- 2026-12-14 19:55 BOT | OpenCode | Publicó el README final en inglés con capturas, arquitectura Mermaid, tabla de servicios AWS, tres casos de uso, guía local/deploy, limitaciones honestas y seguridad; documentos internos siguen en español | Crear Lambda/Amplify, reemplazar el placeholder de demo y ejecutar los tres ejemplos reales.
- 2026-12-14 20:15 BOT | OpenCode | Verificó la sesión AWS en `us-east-1`, validó Nova 2 Lite con `us.amazon.nova-2-lite-v1:0` (`BEDROK_OK`) y migró la decisión/documentación a Node.js 22; los recursos aún no existen | Crear IAM/Lambda/Function URL, autorizar Amplify y configurar el presupuesto.
