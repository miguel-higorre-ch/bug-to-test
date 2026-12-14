# Informe de pruebas — Bug-to-Test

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
| `npm test` | Pasa | 2 archivos, 17 pruebas; salida: `Test Files 2 passed`, `Tests 17 passed`. |
| Playwright: título, botón de ejemplo, carga/tabs/gate y error de red | Pasa en local con API simulada | `npm run test:e2e`: 4 pruebas aprobadas en Chromium. El caso de generación usa un fixture local con Quality Gate 4/4; no invoca Bedrock. El error de red se intercepta en Playwright. |
| Tres ejemplos reales contra el modelo: carrito con total negativo | Bloqueado | No hay Function URL ni despliegue público; no se pudo solicitar una respuesta real. Quality Gate: N/A. |
| Tres ejemplos reales contra el modelo: `POST /users` devuelve 500 en vez de 409 | Bloqueado | No hay Function URL ni despliegue público; no se pudo solicitar una respuesta real. Quality Gate: N/A. |
| Tres ejemplos reales contra el modelo: Guardar no responde en móvil con campo vacío | Bloqueado | No hay Function URL ni despliegue público; no se pudo solicitar una respuesta real. Quality Gate: N/A. |
| Sintaxis de los tres tests generados por el modelo | Bloqueado | No existen salidas reales del modelo que validar con `tsc --noEmit` o `playwright test --list`. `playwright test --list` solo enumera los cuatro tests smoke de este repositorio; no verifica código generado. |

## Repetir las verificaciones

Unitarias, desde la raíz:

```sh
npm test
```

E2E local: crear el archivo ignorado `.env.local` con `VITE_API_URL=http://127.0.0.1:9999`, iniciar Vite en una terminal y ejecutar Playwright en otra. `BASE_URL` es opcional; por defecto usa `http://127.0.0.1:4173`.

```sh
npm run dev -- --host 127.0.0.1 --port 4173
npm run test:e2e
```

El segundo comando va en la otra terminal. Para el E2E local, Playwright intercepta la URL de prueba; no requiere que exista un servicio en el puerto 9999.

Para probar el entorno real, configurar `BASE_URL` con la URL Amplify pública. Los casos que llaman a `/generate` necesitan una API accesible y credenciales/configuración reales; el spec local intercepta la petición deliberadamente para probar la UX sin Bedrock.

## Casos manuales pendientes

Tras desplegar Lambda y Amplify siguiendo `docs/DEPLOY.md`, ejecutar los tres ejemplos en la URL pública. Registrar para cada respuesta el `quality_gate.passed/total` y validar el `playwright_test` recibido, por ejemplo guardándolo como `.ts` y usando `npx playwright test --list`. No se reportan resultados de modelo inventados.
