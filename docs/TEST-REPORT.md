# Informe de pruebas - Bug-to-Test

Fecha: 2026-12-14 (BOT)

## Resultados

| Caso | Resultado | Evidencia |
|---|---|---|
| Quality Gate: `expect()` | Pasa | Vitest cubre código con `expect()` y falla si falta. |
| Quality Gate: no usar `waitForTimeout` | Pasa | Vitest cubre código limpio y fallo al usar `page.waitForTimeout`. |
| Quality Gate: no usar `Math.random` ni `Date.now` | Pasa | Vitest cubre ambos patrones prohibidos y el caso limpio. |
| Quality Gate: selectores semánticos, sin XPath/CSS frágil | Pasa | Vitest cubre locator semántico, XPath y selector CSS frágil. |
| Quality Gate: acciones con `await` (aviso) | Pasa | Vitest verifica acción sin `await` como aviso no puntuable y acción esperada con `await`. El gate limpio es 4/4. |
| Parseo de salida Bedrock | Pasa | Vitest cubre JSON, JSON en fence, un reintento exitoso y fallo después del único reintento. |
| `npm test` | Pasa | 2 archivos, 17 pruebas; `Test Files 2 passed`, `Tests 17 passed`. |
| `npm run build` | Pasa | `tsc -b && vite build` completó sin errores. |
| `npm run lint` | Pasa | `oxlint` sin hallazgos. |
| Playwright: carga, ejemplos, modos, validación y resultados | Pasa | 11/11 pruebas en Chromium: landing, ejemplo sin auto-generar, persistencia de modo al cambiar entrada, validación vacía, límite de 4000 con contexto, carga + secciones + readiness + Quality Gate, apertura de contexto desde missing info, copiar/descargar, URL inválida, ticket + contexto en `input` y error de red. |
| Responsive sin overflow horizontal | Pasa | Verificado a 320, 390, 768 y 1440 px en landing, contexto abierto y resultados. |
| Tres ejemplos reales contra el modelo | Parcial | Demo pública y Function URL con el escenario carrito: HTTP 200, Quality Gate 3/4 en dos invocaciones reales. Falla «Uses semantic selectors» porque el modelo generó selectores CSS (`.cart-total`, `.cart-item`); la UI lo mostró como **Draft**. Faltan los ejemplos API y móvil. |
| Sintaxis de los tests generados por el modelo | Parcial | El test real del carrito (26 líneas) se validó con `npx playwright test --list`: `1 test in 1 file`, sin errores de sintaxis. Falta validar las salidas de los ejemplos API y móvil. |
| Demo pública en AWS | Pasa | `https://main.d1czw7qrqc2f4t.amplifyapp.com` generó el reporte desde la UI con Lambda + Bedrock reales; CORS restringido al dominio Amplify con preflight 200; entrada inválida devuelve 400. |
| Presupuesto AWS | Pasa | `bug-to-test-monthly` de $10 USD/mes con alertas ACTUAL >50%, >80% y >100% y suscriptor EMAIL; la confirmación del correo queda pendiente del lado de Miguel. |

La UI se ejecutó en inglés según `docs/improvements/web-ui-improvements.md`. Las pruebas E2E usan una respuesta simulada local; no invocan Bedrock ni afirman haber ejecutado el script generado. El smoke test público sí usó el modelo real y se detalla abajo.

## Repetir las verificaciones

Unitarias y estáticas, desde la raíz:

```sh
npm test
npm run build
npm run lint
```

E2E local:

```sh
npm run test:e2e
```

Playwright inicia Vite automáticamente en `http://127.0.0.1:4173` e inyecta un `VITE_API_URL` ficticio; el spec intercepta `/generate`. Si ya hay un servidor Vite activo, se reutiliza. `BASE_URL` permite apuntar a otro entorno:

```sh
BASE_URL=https://tu-dominio.example npm run test:e2e
```

## Smoke test de la demo pública (2026-12-14 21:12 BOT)

- URL: `https://main.d1czw7qrqc2f4t.amplifyapp.com` (Amplify, rama `main`).
- Flujo: abrir la URL en Chromium → escribir el escenario «Shopping cart total» → pulsar «Generate executable test».
- Resultado: HTTP 200 desde la Function URL; título «Cart total not updating when product quantity is set to zero»; Quality Gate **3/4**; readiness **Draft**.
- Check fallido: **Uses semantic selectors**. El script real usó `page.locator('.cart-total')` y `page.waitForSelector('.cart-item')`; el gate bloqueó el patrón frágil como estaba diseñado.
- `missing_info`: URL de la aplicación, navegador y sistema operativo (el modelo no los inventó; el script usa `https://example.com/cart` como marcador).
- Sintaxis: el `playwright_test` real de 26 líneas se guardó temporalmente como spec y `npx playwright test --list` reconoció 1 test sin errores; después se eliminó el spec temporal.
- Repetición directa contra la Function URL: 200 con el mismo Quality Gate 3/4 y la misma regla fallida. La variación 4/4 → 3/4 entre invocaciones es esperable en un modelo generativo y muestra que el gate no es decorativo.

Para probar el entorno real con Bedrock, ejecutar los tres ejemplos en la URL pública. El E2E local intercepta la petición deliberadamente para probar la UX sin Bedrock.

## Casos manuales pendientes

- Ejecutar «Unexpected API error» (modo API) y «Mobile save button» (modo UI) en la URL pública y registrar su `quality_gate.passed/total`, `missing_info` y test generado.
- Validar la sintaxis de esos dos tests con `npx playwright test --list` y revisar que los selectores sean semánticos.
- Revisar visualmente la URL pública en desktop y móvil, y medir latencia p95 con respuestas reales.
- No ejecutar los tests generados contra una app objetivo todavía: el guion de demo debe indicar si se usa una app de prueba real o si solo se muestra el artefacto.

No se reportan resultados de modelo inventados: los únicos datos reales son los de este smoke test y la primera invocación a la Function URL documentada en `docs/STATE.md`.
