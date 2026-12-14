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
| Tres ejemplos reales contra el modelo | Bloqueado | No hay Function URL ni despliegue público; no se pudo solicitar una respuesta real. Quality Gate: N/A. |
| Sintaxis de los tests generados por el modelo | Bloqueado | No existen salidas reales del modelo que validar con `tsc --noEmit` o `playwright test --list`. |

La UI se ejecutó en inglés según `docs/improvements/web-ui-improvements.md`. Las pruebas E2E usan una respuesta simulada local; no invocan Bedrock ni afirman haber ejecutado el script generado.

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

Para probar el entorno real con Bedrock, configurar `VITE_API_URL` con la Function URL y ejecutar los tres ejemplos en la URL pública. El E2E local intercepta la petición deliberadamente para probar la UX sin Bedrock.

## Casos manuales pendientes

Tras desplegar Lambda y Amplify siguiendo `docs/DEPLOY.md`, ejecutar los tres ejemplos en la URL pública. Registrar para cada respuesta el `quality_gate.passed/total` y validar el `playwright_test` recibido, por ejemplo guardándolo como `.ts` y usando `npx playwright test --list`. No se reportan resultados de modelo inventados.

También queda pendiente revisar visualmente la URL pública en desktop y móvil, y comprobar el límite de latencia p95 con respuestas reales.
