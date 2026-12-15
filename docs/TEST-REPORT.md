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
| Responsive sin overflow horizontal | Pasa | Verificado a 320, 390, 768 y 1440 px en local, y en la URL pública a 320, 390 y 768 px sin overflow ni errores de consola. |
| Tres ejemplos reales contra el modelo | Pasa | Carrito: 3/4 en dos invocaciones por Function URL y en la UI; falla «Uses semantic selectors» (`.cart-total`, `.cart-item`) y readiness **Draft**. API: 4/4 por Function URL y en la UI. Móvil: 4/4 por Function URL y 3/4 en una ejecución posterior de la UI; la salida varía entre invocaciones. |
| Sintaxis de los tests generados por el modelo | Pasa | Los tres tests reales (carrito 26 líneas, API 8, móvil 10) fueron aceptados por `npx playwright test --list` (`1 test in 1 file` cada uno), sin errores de sintaxis. |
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

## Smoke test de la demo pública (2026-12-14 21:12–21:20 BOT)

- URL: `https://main.d1czw7qrqc2f4t.amplifyapp.com` (Amplify, rama `main`).
- Flujo UI: abrir la URL en Chromium → elegir un ejemplo (llena el formulario) → pulsar «Generate executable test» → revisar el resultado.
- Resultados por ejemplo:

| Ejemplo | Modo | Resultado | Quality Gate | Test generado |
|---|---|---|---|---|
| Shopping cart total | UI | 200; readiness **Draft** | 3/4; falla «Uses semantic selectors» (`.cart-total`, `.cart-item`) | 26 líneas; aceptado por `playwright test --list` |
| Unexpected API error | API | 200 | 4/4 | 8 líneas; aceptado por `--list` |
| Mobile save button | UI | 200; una ejecución posterior en UI devolvió 3/4 | 4/4 directo; 3/4 en la UI posterior | 10 líneas; aceptado por `--list` (salida directa) |

- `missing_info`: 3 elementos en el carrito y 2 en API/móvil; el modelo no inventó URL, navegador ni sistema operativo.
- El carrito se repitió por Function URL y por la UI; el 3/4 y la regla fallida fueron consistentes en las ejecuciones posteriores. La primera invocación había dado 4/4, lo que ilustra la variabilidad del modelo y que el gate no es decorativo.
- CORS: preflight `OPTIONS` 200 con `Access-Control-Allow-Origin` del dominio Amplify; entrada inválida devuelve 400.
- Sintaxis: cada `playwright_test` se guardó temporalmente como spec y se validó con `npx playwright test --list`; los specs temporales se eliminaron después.

Para reproducir el smoke test, usar los tres ejemplos en la URL pública. El E2E local intercepta la petición deliberadamente para probar la UX sin Bedrock.

## Casos manuales pendientes

- Revisar visualmente capturas móviles si se incluyen en el video, y medir latencia p95 con respuestas reales.
- Decidir si el video ejecutará un test generado contra una app objetivo real o si solo mostrará el artefacto; no fingir una ejecución.
- Confirmar la suscripción de alertas del presupuesto desde el correo que envíe AWS.

No se reportan resultados de modelo inventados: los datos de este informe provienen de las invocaciones reales documentadas arriba y en `docs/STATE.md`.
