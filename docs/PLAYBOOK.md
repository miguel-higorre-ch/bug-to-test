# Bug-to-Test: Playbook de prompts multi-agente

Prompts listos para pegar en **Claude Code, Codex CLI, Gemini CLI, Kiro, Cursor** o cualquier agente de código. Están diseñados para que **un agente pueda retomar el trabajo donde lo dejó otro** sin perder contexto.

- Hackathon: Código Facilito × AWS (Reto 5: Productividad laboral)
- Deadline: **11:59 PM BOT**. Congelar features a las **8:00 PM**.
- Desarrollador: 1 persona (Miguel). Región AWS: `us-east-1`. Cuenta Free Tier.

> Nota de vigencia: este playbook conserva el plan original. La decisión más reciente de UI (inglés) y el rediseño están en `docs/improvements/web-ui-improvements.md`, `docs/00-fuente-de-verdad.md` y `docs/STATE.md`.

---

## 0. Cómo usar este playbook

1. Crea el repo vacío y copia este archivo a `docs/PLAYBOOK.md`.
2. Pega el **Prompt 0** en tu primer agente. Crea los archivos de continuidad.
3. Ejecuta los prompts **1 → 9 en orden**, uno por sesión o por bloque de trabajo.
4. Si cambias de agente (límite de uso, error, preferencia), pega el **Prompt R (Retomar)**.
5. Antes de cada commit grande, pega el **Prompt Q (Revisión)**.
6. Si algo se rompe, pega el **Prompt D (Depuración)**.
7. A las 8:00 PM, pega el **Prompt F (Congelamiento)**.

# CONTEXTO ADICIONAL
Ya tengo acceso a Bedrock funcionando en us-east-1 y experiencia previa con Amplify + Lambda en otro proyecto. Aún NO existen los recursos de Bug-to-Test: se crearán nuevos (Lambda, Amplify y rol IAM nuevos, repo nuevo). No reutilices código de proyectos anteriores. El MODEL_ID que me funciona es: amazon.nova-2-lite-v1:0.

**Regla de oro:** el estado del proyecto vive en **archivos del repo**, no en la memoria del chat. Si no está escrito en `docs/STATE.md`, para el siguiente agente no existe.

---

## 1. Protocolo de continuidad (válido para cualquier agente)

### Archivos que garantizan el relevo

| Archivo | Propósito | Quién lo edita |
|---|---|---|
| `AGENTS.md` | Reglas e instrucciones universales. Lo leen Codex, Cursor, Kiro y otros. | Solo se cambia con justificación |
| `CLAUDE.md` | Una línea: `Lee y sigue AGENTS.md.` | Nunca |
| `GEMINI.md` | Una línea: `Lee y sigue AGENTS.md.` | Nunca |
| `docs/00-fuente-de-verdad.md` | Decisiones cerradas, alcance, contrato de API. **Manda sobre todo lo demás.** | Se amplía con registro de cambios |
| `docs/05-tasks.md` | Lista de tareas con estado `[ ]`, `[~]`, `[x]`, `[!]` | Cada agente al terminar una tarea |
| `docs/STATE.md` | Estado actual, siguiente paso exacto, bloqueos, log de relevo | Cada agente, **siempre al terminar** |

### Reglas de relevo

1. Al **empezar**: leer `AGENTS.md`, `docs/00-fuente-de-verdad.md`, `docs/STATE.md`, `docs/05-tasks.md` y correr `git log --oneline -10` y `git status`.
2. Al **terminar** (o si te quedas sin contexto): actualizar `docs/STATE.md` y `docs/05-tasks.md`, y hacer commit.
3. Nunca dejar trabajo sin commitear. Commits pequeños, Conventional Commits.
4. Si contradices un documento, **no lo ignores**: regístralo en el registro de cambios de la fuente de verdad.
5. No inventar datos: si falta información, escribirla en `STATE.md` → "Bloqueos / preguntas".

### Plantilla de `docs/STATE.md`

```markdown
# STATE: Bug-to-Test
Última actualización: <fecha y hora BOT> por <agente>

## Resumen
<2-3 líneas: qué funciona hoy>

## Hito actual
<ej. Slice 2: Lambda + quality gate>

## Hecho
- <tarea> (commit abc1234)

## En progreso
- <tarea>: <qué falta exactamente>

## SIGUIENTE PASO EXACTO
<una acción concreta y verificable>

## Bloqueos / preguntas
- <si no hay, escribir "ninguno">

## URLs y recursos (sin secretos)
- Repo: <url>
- Amplify: <url>
- Lambda Function URL: <url, si es pública y segura de mostrar>

## Log de relevo
- <fecha hora> | <agente> | <qué hizo> | <qué dejó pendiente>
```

---

## 2. Contrato fijo del proyecto (no cambiar sin registrar)

**Entrada** `POST /generate`
```json
{ "input": "texto del bug (máx. 4000 caracteres)", "mode": "ui | api" }
```

**Salida 200**
```json
{
  "title": "string",
  "severity": "Low | Medium | High | Critical",
  "environment": { "browser": "string", "url": "string", "os": "string" },
  "steps": ["string"],
  "expected": "string",
  "actual": "string",
  "missing_info": ["string"],
  "playwright_test": "string (TypeScript)",
  "quality_gate": {
    "passed": 4,
    "total": 4,
    "checks": [{ "name": "string", "ok": true }]
  }
}
```

**Errores:** `400 { "error": "Entrada inválida" }`, `500 { "error": "No se pudo generar. Intenta de nuevo." }`.

**Reglas del Quality Gate** (deterministas, sin LLM):
1. Tiene al menos un `expect(`.
2. Sin `waitForTimeout`.
3. Sin `Math.random` ni `Date.now`.
4. Sin XPath ni selectores CSS frágiles.
5. Acciones con `await` (aviso).

**Arquitectura:** React + Vite + TS + Tailwind en AWS Amplify → Lambda (Node 20, Function URL) → Amazon Bedrock (Converse API, Nova 2 Lite, `MODEL_ID` por variable de entorno) → S3 (URL prefirmada para el `.zip`). Sin base de datos, sin login.

---

## 3. Prompt 0: Bootstrap (crea los archivos de continuidad)

````markdown
# ROL
Eres un tech lead que trabaja en modo spec-driven con un único desarrollador (Miguel, Senior QA/SDET) y un deadline estricto: 11:59 PM BOT de hoy. Congelamiento de features a las 8:00 PM.

# TAREA
Prepara el repositorio para que CUALQUIER agente de código (Claude Code, Codex, Gemini CLI, Kiro, Cursor) pueda continuar el trabajo sin contexto previo.

# PASOS
1. Crea `AGENTS.md` en la raíz con:
   - One-liner de Bug-to-Test y su propuesta de valor: "el bug nace con un test ejecutable".
   - Stack y arquitectura fijos: React + Vite + TS + Tailwind en AWS Amplify → Lambda Node 20 con Function URL → Bedrock Converse API (Nova 2 Lite, `MODEL_ID` por variable de entorno) → S3 para el .zip. Sin DB, sin login. Región us-east-1.
   - El contrato de la API y las 5 reglas del Quality Gate (están en la sección 2 de docs/PLAYBOOK.md).
   - Protocolo de relevo: al empezar leer AGENTS.md, docs/00-fuente-de-verdad.md, docs/STATE.md, docs/05-tasks.md y correr `git log --oneline -10` y `git status`; al terminar actualizar STATE.md y 05-tasks.md y hacer commit.
   - Convenciones: código, nombres y commits en inglés (Conventional Commits); documentos y UI en español.
   - Reglas duras: sin secretos ni ARN reales en el repo, solo datos públicos o de prueba, no agregar funcionalidades fuera de alcance, preferir simple y funcionando sobre abstracto.
   - Definition of Done: funciona en la URL pública, tiene prueba asociada, sin secretos, README actualizado.
2. Crea `CLAUDE.md` y `GEMINI.md` con una sola línea: `Lee y sigue AGENTS.md.`
3. Crea `docs/STATE.md` con la plantilla de la sección 1 de docs/PLAYBOOK.md, rellenada con el estado inicial.
4. Crea `docs/05-tasks.md` vacío con la leyenda de estados `[ ]` pendiente, `[~]` en progreso, `[x]` hecho, `[!]` bloqueado.
5. Crea `.gitignore` (node_modules, dist, .env, .env.*, !.env.example, *.zip, coverage, .amplify).
6. Haz commit: `chore: bootstrap agent continuity files`.

# REGLAS
- No hagas preguntas. Si falta algo, decide lo más simple y regístralo en STATE.md.
- Al terminar, muestra un resumen de máximo 8 líneas y el SIGUIENTE PASO EXACTO.
````

---

## 4. Prompt 1: Documentos (spec-driven)

````markdown
# CONTEXTO
Lee AGENTS.md y docs/STATE.md. Estamos en la fase de documentación del proyecto Bug-to-Test. No escribas código todavía.

# TAREA
Genera en /docs los siguientes archivos Markdown, concisos y accionables (en español):

1. `00-fuente-de-verdad.md` (1-2 páginas máximo). Documento maestro; si otro lo contradice, este manda. Incluye: nombre y one-liner; problema y usuario objetivo (devs y QA); propuesta de valor; decisiones cerradas (stack, región, modelo, sin DB, sin login); alcance IN/OUT; contrato JSON de la API; reglas del Quality Gate; los 3 ejemplos precargados; tabla "criterio del jurado → evidencia concreta" (Impacto 25%, Innovación 25%, AWS 35%, Entregables 15%); restricciones (deadline, Free Tier, seguridad); glosario; registro de cambios con fecha y hora.
2. `01-requirements.md`: RF-01… y RNF-01… (límite de entrada 4000 caracteres, latencia objetivo, responsive, accesibilidad básica, sin secretos). Cada RF con criterios Given/When/Then y prioridad Must/Should/Could. Cierra con matriz de trazabilidad RF → componente → prueba.
3. `02-design.md`: diagrama de arquitectura en Mermaid; secuencia del flujo "generar" en Mermaid; árbol de componentes React; diseño del prompt de sistema y del parseo con un reintento; diseño del linter; manejo de errores; IAM de mínimo privilegio (solo bedrock:InvokeModel sobre el modelo usado y s3:PutObject/GetObject sobre el bucket del proyecto); wireframe ASCII de la pantalla.
4. `03-methodology.md`: spec-driven con vertical slices (UI → Lambda → Bedrock desplegado en cada incremento); timeboxing (si un bloque pasa del 30% del tiempo, recortar alcance); trunk-based con deploy continuo y Conventional Commits; Definition of Done; estrategia de pruebas (Vitest para el linter, smoke E2E con Playwright contra la URL desplegada, validación manual de los 3 ejemplos); cronograma por bloques hasta las 11:59 PM con congelamiento a las 8:00 PM; registro de riesgos con mitigación (Bedrock sin cuota, CORS, JSON roto, timeout de Lambda, límite de tiempo).
5. `04-demo-script.md`: guion de video de 4 minutos (problema → arquitectura nombrando los servicios AWS → demo en vivo con los 3 ejemplos y descarga del zip → ejecutar el test localmente y mostrar que falla → cierre).
6. `05-tasks.md`: lista de tareas ordenada, derivada de los RF, con estimación en minutos y bloque horario. Marca el primer slice (hello end-to-end con URL pública) como prioridad máxima.

# REGLAS
- Cada documento debe ser coherente con AGENTS.md y el contrato fijo.
- No agregues funcionalidades fuera de alcance; si propones algo extra, ponlo en una sección "Futuro".
- Al terminar: actualiza docs/STATE.md, haz commit `docs: add spec documents` y muestra el SIGUIENTE PASO EXACTO.
````

---

## 5. Prompt 2: Scaffold del proyecto

````markdown
# CONTEXTO
Lee AGENTS.md, docs/00-fuente-de-verdad.md, docs/STATE.md y docs/05-tasks.md. Ejecuta SOLO las tareas de scaffold.

# TAREA
1. Inicializa el frontend en la raíz con Vite + React + TypeScript + Tailwind.
2. Crea `.env.example` con `VITE_API_URL=` (sin valores reales).
3. Crea la carpeta `/backend` con `package.json` (type: module), `handler.mjs` y `lint.mjs` vacíos con comentarios de propósito.
4. Configura Vitest para `/backend`. Agrega scripts: `dev`, `build`, `test`, `test:e2e`.
5. Crea un README base con secciones: Problema, Demo (placeholder), Arquitectura (Mermaid), Cómo correr, Servicios AWS usados, Ejemplos.
6. Verifica que `npm run build` pasa.

# DEFINITION OF DONE
Build verde, sin secretos, commit `chore: scaffold frontend and backend`, STATE.md y 05-tasks.md actualizados.
````

---

## 6. Prompt 3: Backend (Lambda + Quality Gate)

````markdown
# CONTEXTO
Lee AGENTS.md y docs/STATE.md. Implementa SOLO el backend según el contrato de AGENTS.md.

# TAREA
1. `backend/lint.mjs`: exporta `lint(code)` que devuelve `{ passed, total, checks:[{name, ok}] }` con las reglas deterministas del Quality Gate (expect presente, sin waitForTimeout, sin Math.random/Date.now, sin XPath ni selectores CSS frágiles, acciones con await).
2. `backend/handler.mjs`:
   - Cliente `BedrockRuntimeClient` en us-east-1, `ConverseCommand`, modelo desde `process.env.MODEL_ID`.
   - Prompt de sistema (en español) que obliga a devolver SOLO JSON con: title, severity, environment{browser,url,os}, steps[], expected, actual, missing_info[], playwright_test. Reglas: no inventar datos (usar missing_info), selectores semánticos (getByRole/getByLabel/getByTestId), el test debe fallar mientras el bug exista, siempre al menos un expect(), máximo 40 líneas. Si `mode` es "api", usar el fixture `request` de Playwright.
   - Parseo robusto: quitar fences ```json, `JSON.parse`, y UN reintento si falla. Si falla otra vez, devolver 500 con el mensaje genérico (loguear el detalle en CloudWatch, nunca devolverlo al cliente).
   - Validar entrada: `input` obligatorio, máximo 4000 caracteres, `mode` por defecto "ui".
   - Adjuntar `quality_gate` al resultado.
   - Respuestas con `Content-Type: application/json`. No agregar headers CORS a mano si la Function URL los maneja.
3. Tests Vitest de `lint.mjs`: un caso que pasa y uno que falla por cada regla, más un caso de código limpio con 4/4.
4. Tests del parseo con respuestas simuladas (JSON válido, JSON con fences, JSON roto).

# DEFINITION OF DONE
`npm test` en /backend en verde. Commit `feat(backend): lambda handler and quality gate`. Documenta en STATE.md cómo desplegar el Lambda (zip + variables de entorno + rol IAM de mínimo privilegio). No intentes desplegar a AWS si no tienes credenciales: deja los pasos manuales en STATE.md.
````

---

## 7. Prompt 4: Frontend (vertical slices)

````markdown
# CONTEXTO
Lee AGENTS.md, docs/02-design.md y docs/STATE.md. Implementa el frontend por slices, haciendo commit y actualizando STATE.md al cerrar cada uno.

# SLICES
1. **Hello end-to-end:** una página con textarea, botón "Generar" que llama a `VITE_API_URL` y muestra la respuesta cruda. (Este es el hito más importante: debe funcionar en la URL pública de Amplify.)
2. **Resultado estructurado:** tabs "Reporte | Test | Preguntas pendientes". Reporte con tarjetas (severidad con color, pasos, esperado/actual). Test con código resaltado y botón copiar. Preguntas pendientes con `missing_info`.
3. **Quality Gate:** insignia "Quality Gate: N/M" con detalle expandible por regla (✓/✗).
4. **Ejemplos y modo:** selector UI/API y 3 botones de ejemplo precargados (carrito con total negativo; POST /users 500 en vez de 409; botón "Guardar" que no responde en móvil con campo vacío).
5. **Descarga:** botón "Descargar .zip" con `bug-report.md` y `repro.spec.ts` (generar el zip en el navegador con una librería ligera; no hace falta S3 para el MVP si complica el tiempo, regístralo en la fuente de verdad si lo recortas).
6. **Robustez UX:** estados de carga, errores claros en español, contador de caracteres (máx. 4000), responsive, foco y etiquetas accesibles.

# REGLAS
- Un solo estilo visual limpio, sin librerías pesadas.
- No uses `<form>`; usa manejadores `onClick`/`onChange`.
- Cada slice termina desplegado (push a main → Amplify). Verifica en la URL pública, no solo en local.
- Commits: `feat(ui): <slice>`.
````

---

## 8. Prompt 5: Despliegue AWS (guía y verificación)

````markdown
# CONTEXTO
Lee AGENTS.md y docs/STATE.md. Si no tienes credenciales AWS, genera una guía paso a paso en docs/DEPLOY.md para que Miguel lo ejecute manualmente, y marca cada paso verificable.

# TAREA: docs/DEPLOY.md
Incluye pasos exactos y comprobaciones para:
1. **Bedrock:** confirmar acceso al modelo Nova 2 Lite en us-east-1 (playground + prueba por CLI/SDK con Converse API). Anotar el `MODEL_ID` (inference profile si aplica). Si hay cuota 0 o acceso denegado: pasar a Paid plan (los créditos se conservan) y NO crear una AWS Organization.
2. **Lambda:** runtime Node.js 20, timeout 60 s, memoria 512 MB, variable `MODEL_ID`, rol IAM de mínimo privilegio, Function URL con auth NONE y CORS limitado al dominio de Amplify cuando se conozca.
3. **Amplify:** conectar el repo de GitHub, rama main, variable `VITE_API_URL` = Function URL, build `npm run build`, directorio `dist`.
4. **(Opcional) S3:** bucket privado + URL prefirmada para el zip, solo si el tiempo lo permite.
5. **Verificación final:** abrir la URL pública en ventana de incógnito, ejecutar los 3 ejemplos y confirmar que ninguno devuelve error.
6. **Seguridad:** sin secretos en el repo, Function URL con límite de entrada de 4000 caracteres, presupuesto de AWS (alerta) configurado.

# DEFINITION OF DONE
DEPLOY.md completo, STATE.md actualizado con las URLs (sin secretos) y commit `docs: deployment guide`.
````

---

## 9. Prompt 6: Pruebas (enfoque QA)

````markdown
# CONTEXTO
Lee AGENTS.md y docs/STATE.md. Eres un SDET: el valor de este proyecto es que sea confiable.

# TAREA
1. Verifica que los tests de Vitest de /backend cubren las 5 reglas del linter y el parseo.
2. Crea `e2e/smoke.spec.ts` con Playwright contra `process.env.BASE_URL`:
   - La página carga y muestra el título.
   - Un botón de ejemplo rellena el textarea.
   - "Generar" muestra estado de carga y luego las tabs.
   - La insignia del Quality Gate es visible.
   - Un error de red muestra un mensaje en español sin romper la página.
3. Crea `docs/TEST-REPORT.md` con una tabla: caso, resultado, evidencia. Incluye los 3 ejemplos probados manualmente y el resultado del Quality Gate de cada uno.
4. Revisa que el test generado por el modelo para los 3 ejemplos sea sintácticamente válido (pásalo por `tsc --noEmit` o `npx playwright test --list`).

# DEFINITION OF DONE
`npm test` y `npm run test:e2e` documentados y pasando (o fallos documentados con causa). Commit `test: unit and e2e smoke`.
````

---

## 10. Prompt 7: README y evidencias para el jurado

````markdown
# CONTEXTO
Lee AGENTS.md y docs/00-fuente-de-verdad.md. Prepara los entregables que pesan en la evaluación.

# TAREA
Reescribe el README.md final con:
1. Título, one-liner y badge/enlace a la demo pública.
2. Problema y solución en 5 líneas.
3. Capturas o GIF de la app (deja placeholders si no puedes generarlos).
4. **Arquitectura** con diagrama Mermaid y una tabla "Servicio AWS → rol en la solución" (Amplify, Lambda, Bedrock, S3 si se usa).
5. Qué lo diferencia: test ejecutable, Quality Gate determinista, `missing_info` que evita inventar datos.
6. Casos de uso (los 3 ejemplos con entrada y salida resumida).
7. Cómo correrlo localmente y cómo desplegarlo.
8. Limitaciones honestas y trabajo futuro. No afirmes que "no existe nada igual".
9. Seguridad: datos de prueba, sin información personal, sin secretos.

# DEFINITION OF DONE
README claro para un jurado que lo lee en 2 minutos. Commit `docs: final readme`.
````

---

## 11. Prompt 8: Video y envío

````markdown
# CONTEXTO
Lee docs/04-demo-script.md y docs/STATE.md.

# TAREA
Genera `docs/SUBMISSION-CHECKLIST.md` con casillas verificables:
- [ ] Repo público con código y README.
- [ ] URL de demo pública verificada en incógnito y en móvil.
- [ ] Los 3 ejemplos funcionan en la URL pública.
- [ ] Video de máximo 5 minutos (objetivo 4:00; más de 5:00 descalifica) mostrando objetivos, componentes principales y demo funcional.
- [ ] El video nombra explícitamente los servicios AWS y muestra el diagrama.
- [ ] Sin información sensible a la vista (claves, ARN, correo, ID de cuenta).
- [ ] El video se subió y su enlace abre sin iniciar sesión.
- [ ] Envío completado con al menos 30 minutos de margen.

Después ajusta `docs/04-demo-script.md` con tiempos por sección y las frases exactas a decir en los primeros 30 segundos (problema + propuesta de valor).
````

---

## 12. Prompt R: Retomar (cambio de agente)

````markdown
# SITUACIÓN
Estás retomando un proyecto en curso (Bug-to-Test) que otro agente dejó a medias. Tienes cero memoria de la sesión anterior. El deadline es 11:59 PM BOT de hoy.

# PROCEDIMIENTO (obligatorio, en este orden)
1. Lee `AGENTS.md`, `docs/00-fuente-de-verdad.md`, `docs/STATE.md` y `docs/05-tasks.md`.
2. Ejecuta `git status`, `git log --oneline -15` y `git diff --stat`.
3. Verifica el estado real: corre `npm install` si hace falta, `npm run build` y `npm test`. Anota qué pasa y qué falla.
4. Compara lo que dice STATE.md con la realidad del repo. Si hay diferencias, corrige STATE.md y regístralo en el log de relevo.
5. Si hay cambios sin commitear, revísalos: haz commit si están completos o descártalos solo si estás seguro de que son basura (en duda, guárdalos con `git stash` y anótalo).
6. Muestra a Miguel un resumen de máximo 8 líneas: qué funciona, qué falla, y el SIGUIENTE PASO EXACTO.
7. Continúa con ese paso sin pedir confirmación, salvo que haya un bloqueo real.

# REGLAS
- No rehagas trabajo que ya funciona.
- No cambies decisiones cerradas de la fuente de verdad. Si crees que hay que cambiarlas, propón el cambio y regístralo antes de aplicarlo.
- Antes de terminar: actualiza STATE.md y 05-tasks.md y haz commit.
````

---

## 13. Prompt Q: Revisión de calidad (antes de cada commit grande)

````markdown
# TAREA
Actúa como revisor SDET senior. Revisa los cambios recientes (`git diff main~3..HEAD` o los commits indicados) contra AGENTS.md y docs/00-fuente-de-verdad.md.

# CHECKLIST
1. ¿Respeta el contrato de la API y el alcance? Señala cualquier funcionalidad fuera de alcance.
2. ¿Hay secretos, ARN, IDs de cuenta o URLs privadas en el código, README o historial?
3. ¿El manejo de errores es claro para el usuario y no filtra detalles internos?
4. ¿Hay entrada sin validar (longitud, tipo, `mode`)?
5. ¿El Quality Gate cubre las 5 reglas y sus tests?
6. ¿La app funciona en la URL pública, no solo en local?
7. ¿Hay código muerto, TODOs sin registrar o dependencias innecesarias?
8. ¿STATE.md y 05-tasks.md reflejan la realidad?

# SALIDA
Una tabla con hallazgos: severidad (Alta/Media/Baja), archivo, problema, corrección sugerida. Corrige las de severidad Alta de inmediato y registra el resto en STATE.md → "Bloqueos / preguntas".
````

---

## 14. Prompt D: Depuración (protocolo anti-bucle)

````markdown
# SITUACIÓN
Algo falla y llevamos más de 20 minutos con el mismo problema. Sigue este protocolo para no entrar en bucle.

# PROTOCOLO
1. **Reproduce:** describe el comando o acción exacta y el error completo (copia el mensaje literal).
2. **Aísla la capa:** ¿falla el frontend, la Function URL, el Lambda, Bedrock, IAM, CORS o Amplify? Prueba cada capa por separado (por ejemplo `curl` a la Function URL; invocación directa del Lambda; llamada mínima a Bedrock).
3. **Hipótesis:** lista máximo 3, ordenadas por probabilidad. Comprueba una a la vez con un cambio mínimo.
4. **Causas frecuentes en este proyecto:**
   - Bedrock: ID de modelo incorrecto (falta el inference profile), cuota 0, acceso denegado por IAM, región distinta a us-east-1.
   - Lambda: timeout corto (subir a 60 s), falta `type: module`, falta el SDK de Bedrock empaquetado, `MODEL_ID` no definido.
   - CORS: Function URL sin CORS o con origen incorrecto; preflight `OPTIONS` no respondido.
   - JSON roto del modelo: revisar fences, truncamiento por `maxTokens`, y el reintento.
   - Amplify: variable `VITE_API_URL` definida después del build (hay que redeploy); ruta de build incorrecta.
5. **Regla de salida:** si tras 3 hipótesis no hay avance, DETENTE, escribe en STATE.md → "Bloqueos" lo que probaste y lo que descartaste, y propón un plan B que recorte alcance (por ejemplo, otro modelo Nova, respuesta cruda sin zip, o ejemplos precargados con respuestas estáticas de respaldo).
6. No cambies varias cosas a la vez ni reescribas archivos enteros para "probar".
````

---

## 15. Prompt F: Congelamiento (8:00 PM)

````markdown
# SITUACIÓN
Son las 8:00 PM BOT. Se congelan las funcionalidades. A partir de ahora solo se permiten correcciones de errores críticos, README, video y envío.

# TAREA
1. Revisa `docs/05-tasks.md`: todo lo que esté `[ ]` o `[~]` y no sea crítico pasa a "Futuro" en docs/00-fuente-de-verdad.md.
2. Ejecuta el Prompt Q (Revisión) sobre todo el repo.
3. Verifica en la URL pública, en incógnito: los 3 ejemplos, la insignia del Quality Gate, la descarga y el comportamiento ante un error.
4. Verifica que no queden secretos en el repo ni en el historial (`git log -p | grep -iE "AKIA|secret|token|arn:aws"`).
5. Etiqueta el commit final: `git tag v1.0-hackathon`.
6. Actualiza docs/STATE.md con "CONGELADO" y el estado final. Muestra el SIGUIENTE PASO EXACTO: grabar el video con docs/04-demo-script.md.

# REGLAS
- No agregues nada nuevo. Ante la duda, no lo toques.
````

---

## 16. Notas por agente

| Agente | Cómo cargar el contexto | Consejo |
|---|---|---|
| **Claude Code** | Lee `CLAUDE.md`, que redirige a `AGENTS.md`. | Pega el prompt de la fase actual; usa `/clear` entre fases para ahorrar contexto. |
| **Codex CLI** | Lee `AGENTS.md` automáticamente. | Dale un prompt por fase; pide que haga commit al final de cada tarea. |
| **Gemini CLI** | Lee `GEMINI.md`, que redirige a `AGENTS.md`. | Si no lo carga solo, empieza con "Lee AGENTS.md y docs/STATE.md". |
| **Kiro** | Usa specs nativas (`requirements.md`, `design.md`, `tasks.md`). | Pide que mapee `docs/01-requirements.md`, `02-design.md` y `05-tasks.md` a su estructura de specs. |
| **Cursor / otros** | Cargan `AGENTS.md` o reglas del proyecto. | Si no lo detectan, pega el Prompt R. |

**Si un agente se queda sin cuota a mitad de tarea:** pídele (o hazlo tú) que escriba `docs/STATE.md` y haga commit antes de cerrar. El siguiente agente arranca con el Prompt R.

---

## 17. Orden recomendado y tiempos de referencia

| Orden | Prompt | Tiempo objetivo |
|---|---|---|
| 1 | Prompt 0: Bootstrap | 10 min |
| 2 | Prompt 1: Documentos | 30-40 min |
| 3 | Prompt 2: Scaffold | 15 min |
| 4 | Prompt 5: Despliegue (en paralelo con el 3) | 30-45 min |
| 5 | Prompt 3: Backend | 45-60 min |
| 6 | Prompt 4: Frontend (slice 1 primero) | 90-120 min |
| 7 | Prompt 6: Pruebas | 30-45 min |
| 8 | Prompt 7: README | 20-30 min |
| 9 | Prompt F a las 8:00 PM | 15 min |
| 10 | Prompt 8: Video y envío | 90 min |

Ajusta según la hora real de inicio. Si un bloque se pasa del 30%, recorta alcance.
