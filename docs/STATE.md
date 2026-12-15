# STATE: Bug-to-Test
Última actualización: 2026-12-14 21:27 BOT por OpenCode

## Resumen
Bug-to-Test está desplegado y operativo en AWS. Frontend React/Vite en AWS Amplify (`https://main.d1czw7qrqc2f4t.amplifyapp.com`), backend Lambda Node.js 22 con Function URL y Amazon Bedrock Converse API (Nova 2 Lite, `us.amazon.nova-2-lite-v1:0`) en `us-east-1`. Los tres ejemplos precargados se verificaron contra el modelo real por Function URL y desde la UI; los Quality Gate variaron entre 3/4 y 4/4 y el gate marcó **Draft** cuando detectó selectores frágiles. 17/17 Vitest, 11/11 Playwright locales, build y lint verdes. Presupuesto AWS de $10/mes con alertas al 50/80/100% configurado. El checklist de envío y el guion de demo están listos; quedan la pasada manual en incógnito/móvil, la latencia p95, grabar/subir el video y enviar.

## Hito actual
Despliegue completo, demo pública verificada y tres ejemplos probados contra el modelo real. Funcionalidad congelada; solo quedan la pasada manual, la latencia p95 y los entregables (video y envío).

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
- Rediseño UI/UX completo aplicado desde `docs/improvements/web-ui-improvements.md`: hero, tarjetas UI/API, entrada por descripción o ticket, contexto opcional, ejemplos, progreso honesto y resultados por secciones.
- UI en inglés; prompt de Bedrock y nombres de checks del Quality Gate en inglés; contrato de API y mensajes `400`/`500` sin cambios.
- El contexto opcional (URL, entorno, navegador/dispositivo, error y notas) se compone dentro de `input`; OpenAPI no está soportado y la UI lo declara.
- Resultados con Bug analysis, Expected vs actual, Reproduction steps, Test scenario, script con copiar/descargar, missing info con acción para añadir contexto, readiness derivado y Quality Gate.
- Componentes reutilizables en `src/components`, utilidades en `src/lib` y datos de ejemplos en `src/data`; se eliminó `src/App.css` porque no se importaba.
- `npm run build`, `npm test` (17/17), `npm run lint` y `npm run test:e2e` (11/11) pasan el 2026-12-14 a las 19:40 BOT.
- Verificado sin overflow horizontal en 320, 390, 768 y 1440 px.
- README final en inglés con one-liner, badge de demo en vivo, problema/solución, capturas reales, arquitectura Mermaid, tabla Amplify/Lambda/Bedrock/S3, contrato API, diferenciadores, tres casos de uso, ejecución local, despliegue, limitaciones, trabajo futuro y seguridad.
- Capturas reales en `docs/assets/`: workspace de escritorio y resultado generado; la segunda usa una respuesta simulada y así se declara en el README.
- Para el despliegue se migró Lambda a Node.js 22 y se fijó `MODEL_ID=us.amazon.nova-2-lite-v1:0`; el ID base fue rechazado para on-demand y el inference profile respondió `BEDROK_OK` en `us-east-1`.
- Verificado que `bug-to-test-lambda-role`, `bug-to-test-api` y la app Amplify `bug-to-test` no existían antes de crearlos.
- Creado `bug-to-test-lambda-role` con `AWSLambdaBasicExecutionRole` y política inline `bedrock:InvokeModel` para el inference profile y los modelos de `us-east-1`, `us-east-2` y `us-west-2`.
- Empaquetado `backend/` con dependencias de producción y creada `bug-to-test-api` con runtime `nodejs22.x`, handler `handler.handler`, timeout 60 s, memoria 512 MB y `MODEL_ID=us.amazon.nova-2-lite-v1:0`.
- Creada Function URL auth NONE y ambas declaraciones de invocación pública; la Function URL respondió `400 {"error":"Entrada inválida"}` y `200` con Quality Gate 4/4 en una primera invocación real a Bedrock.
- Añadido `amplify.yml` (Node.js 22, `npm ci`, artifact `dist`) y publicado en `main` (`2387e7f`).
- App Amplify `bug-to-test` creada por Miguel con la GitHub App sobre `miguel-higorre-ch/bug-to-test`, rama `main`; build 1 en `SUCCEED`.
- Configurado `VITE_API_URL` en la rama `main` con la Function URL, regla SPA hacia `/index.html` y build 2 en `SUCCEED`.
- CORS de la Function URL restringido a `https://main.d1czw7qrqc2f4t.amplifyapp.com` y `https://d1czw7qrqc2f4t.amplifyapp.com`; preflight `OPTIONS` 200 con `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods: POST` y `Access-Control-Allow-Headers: content-type` correctos.
- Presupuesto `bug-to-test-monthly` de $10 USD/mes con tres notificaciones `ACTUAL` (>50%, >80%, >100%) y suscriptor `EMAIL` (correo fuera del repo; Miguel debe confirmar la suscripción).
- Verificación pública del 2026-12-14 21:12 BOT: la UI en Amplify generó con el modelo real el escenario del carrito; título «Cart total not updating when product quantity is set to zero», Quality Gate 3/4 y readiness **Draft** porque falló «Uses semantic selectors» (el modelo generó selectores CSS `.cart-total`/`.cart-item`). El test real de 26 líneas fue reconocido por `npx playwright test --list` (1 test, sin errores de sintaxis). Repetido por Function URL: 200 y 3/4 con la misma regla fallida.
- Los otros dos ejemplos también se ejecutaron contra el modelo real: «Unexpected API error» (modo API) devolvió 200 y Quality Gate 4/4 por Function URL y en la UI; «Mobile save button» devolvió 200 y 4/4 por Function URL, y una ejecución posterior en la UI devolvió 3/4 (la salida del modelo varía). Los tests de 8 y 10 líneas fueron aceptados por `npx playwright test --list`.

## En progreso
- Checklist de envío (`docs/SUBMISSION-CHECKLIST.md`) y guion de demo (`docs/04-demo-script.md`) listos; falta la pasada manual en incógnito/móvil, la latencia p95, grabar/subir el video y completar el envío.

## SIGUIENTE PASO EXACTO
Abrir la URL pública en incógnito y en móvil, grabar el video de 4:00 con `docs/04-demo-script.md`, subirlo, verificar el enlace sin sesión y enviar antes de las 23:29 BOT; marcar cada casilla de `docs/SUBMISSION-CHECKLIST.md`.

## Bloqueos / preguntas
- El correo de contacto de la cuenta AWS apareció vacío en la API; el presupuesto usa el correo indicado por Miguel (no guardado en el repo). La suscripción `EMAIL` queda pendiente de que Miguel confirme el enlace que envíe AWS.
- En vivo el Quality Gate marcó **Draft** (3/4) por selectores CSS frágiles generados por el modelo; es el comportamiento esperado del gate, no un fallo del despliegue. No ocultarlo: sirve para demostrar que el gate detecta problemas antes de la revisión.
- OpenAPI no se implementó: requiere que el backend obtenga y procese la especificación; añadirlo rompería el alcance del contrato actual. La UI lo comunica y permite pegar la operación como texto.
- La latencia p95 no está medida formalmente; el timeout de Lambda es 60 s.

## URLs y recursos (sin secretos)
- Repo: https://github.com/miguel-higorre-ch/bug-to-test
- Demo pública: https://main.d1czw7qrqc2f4t.amplifyapp.com
- App Amplify: `bug-to-test` (`d1czw7qrqc2f4t`, rama `main`, GitHub App)
- Lambda: `bug-to-test-api` (Node.js 22, Function URL auth NONE; la URL está configurada en `VITE_API_URL` de la rama y no se copia al repo)
- Rol IAM: `bug-to-test-lambda-role` (`AWSLambdaBasicExecutionRole` + `bedrock:InvokeModel` limitado al inference profile y sus tres modelos)
- Presupuesto: `bug-to-test-monthly` ($10/mes, alertas 50/80/100% ACTUAL)
- Modelo: `us.amazon.nova-2-lite-v1:0`

## Guía de despliegue

- Procedimiento manual y estado real del despliegue: `docs/DEPLOY.md`.
- Verificaciones y smoke test público: `docs/TEST-REPORT.md`.

## Log de relevo
- 2026-12-14 18:35 BOT | Codex | Publicó los seis commits de UI en `origin/main`; AWS no está autenticado y faltan recursos | Crear Lambda/Amplify, configurar VITE_API_URL y verificar demo pública.
- 2026-12-14 18:44 BOT | Codex | Redactó guía manual de despliegue y verificación; añadió la ruta AWS CLI por deprecación de Node.js 20; AWS sigue sin sesión | Ejecutar `docs/DEPLOY.md` con Miguel y registrar URLs reales tras el despliegue.
- 2026-12-14 18:58 BOT | Codex | Verificó 17/17 Vitest y 4/4 Playwright locales; añadió `e2e/smoke.spec.ts` y `docs/TEST-REPORT.md`; las respuestas reales del modelo no están disponibles sin Lambda URL | Desplegar según `docs/DEPLOY.md`, ejecutar los tres ejemplos y validar sintaxis y Quality Gate de cada respuesta real.
- 2026-12-14 19:20 BOT | Codex | Aplicó el rediseño de interfaz acotado al flujo y API existentes; build verde; actualizó README | Desplegar UI en Amplify y revisar visualmente la URL pública cuando se creen los recursos AWS.
- 2026-12-14 19:40 BOT | OpenCode | Aplicó el rediseño completo de `docs/improvements/web-ui-improvements.md`: UI y salida en inglés, entrada por descripción o ticket, contexto opcional compuesto en `input`, resultados por secciones, readiness y 11 E2E verdes; OpenAPI queda fuera de alcance | Desplegar según `docs/DEPLOY.md` y probar los tres ejemplos contra Bedrock.
- 2026-12-14 19:55 BOT | OpenCode | Publicó el README final en inglés con capturas, arquitectura Mermaid, tabla de servicios AWS, tres casos de uso, guía local/deploy, limitaciones honestas y seguridad; documentos internos siguen en español | Crear Lambda/Amplify, reemplazar el placeholder de demo y ejecutar los tres ejemplos reales.
- 2026-12-14 20:15 BOT | OpenCode | Verificó la sesión AWS en `us-east-1`, validó Nova 2 Lite con `us.amazon.nova-2-lite-v1:0` (`BEDROK_OK`) y migró la decisión/documentación a Node.js 22 | Crear IAM/Lambda/Function URL, autorizar Amplify y configurar el presupuesto.
- 2026-12-14 20:25 BOT | OpenCode | Creó el rol IAM, empaquetó `backend/` y creó `bug-to-test-api` Node.js 22 con Function URL; validó 400/200 reales con Quality Gate 4/4 | Crear la app Amplify con GitHub App y restringir CORS.
- 2026-12-14 21:10 BOT | OpenCode | Configuró `VITE_API_URL`, regla SPA y CORS restringido; build 2 en `SUCCEED`; creó el presupuesto de $10/mes con alertas 50/80/100% | Verificar la demo pública de punta a punta.
- 2026-12-14 21:15 BOT | OpenCode | Verificó la demo pública (UI → Lambda → Bedrock) con el escenario del carrito: Quality Gate 3/4 (falla «Uses semantic selectors»), test real con sintaxis válida en Playwright; actualizó README con URL viva y documentación | Probar los ejemplos API y móvil, grabar el video y enviar.
- 2026-12-14 21:20 BOT | OpenCode | Verificó los tres ejemplos contra el modelo real por Function URL y UI: carrito 3/4 (Draft por selectores CSS), API 4/4 y móvil 4/4/3/4; los tres tests generados son válidos en `playwright test --list`. Documentó la variabilidad y cerró RF-04/RF-07 | Revisión móvil, latencia p95, video y envío.
- 2026-12-14 21:22 BOT | OpenCode | Verificó la URL pública a 320, 390 y 768 px sin overflow ni errores de consola; actualizó informe, README y estado final | Medir latencia p95, grabar video y enviar.
- 2026-12-14 21:27 BOT | OpenCode | Creó `docs/SUBMISSION-CHECKLIST.md` con las ocho verificaciones de envío y reescribió `docs/04-demo-script.md` con tiempos por sección y frases literales para los primeros 30 segundos | Pasada manual en incógnito/móvil, grabar/subir el video y enviar antes de 23:29 BOT.
