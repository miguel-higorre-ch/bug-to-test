# Metodología y entrega

## Desarrollo spec-driven por slices

Cada slice debe completar UI → Lambda → Bedrock y desplegarse en la URL pública; priorizar el primer «hello end-to-end» para demostrar conectividad real antes del acabado visual. Al superar el 30% del tiempo restante en un bloque, recortar alcance y registrar el recorte.

## Flujo de trabajo

- Trunk-based: rama principal, cambios pequeños y frecuentes, deploy continuo al integrar.
- Commits en inglés con Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Documentación en español; UI y mensajes al usuario en inglés desde el rediseño de `docs/improvements/web-ui-improvements.md`.
- Actualizar `docs/STATE.md` y `docs/05-tasks.md` al cerrar cada tarea; no dejar trabajo completado sin commit.

## Definition of Done

- El cambio satisface sus criterios Given/When/Then.
- Hay prueba asociada y pasa localmente.
- El flujo relevante funciona en URL pública; no basta con localhost.
- No hay secretos ni datos personales en archivos, historial o demo.
- README, tasks y state reflejan el producto real.

## Pruebas

- Vitest: reglas individuales y agregación del Quality Gate; parseo JSON válido, fenced, inválido y reintento.
- Playwright smoke E2E contra `BASE_URL`: carga, ejemplo, carga de estado, secciones del resultado, readiness, copiar/descargar, URL inválida, ticket/contexto y error de red.
- Manual en URL pública: tres ejemplos, revisión del test y descarga del ZIP.
- Sintaxis de tests generados: `tsc --noEmit` o `npx playwright test --list`.

## Cronograma BOT (14 dic, inicio 18:00)

| Hora | Bloque | Salida |
|---|---|---|
| 18:00–18:30 | Slice 1: UI + Lambda + Bedrock | Hello end-to-end accesible por URL pública (máxima prioridad) |
| 18:30–19:10 | Validación, prompt, parseo y Quality Gate | Contrato integrado y casos críticos |
| 19:10–19:40 | Resultado, ejemplos y errores UX | Tres ejemplos cargables y resultado legible |
| 19:40–20:00 | Smoke E2E y estabilización | Congelar features a las 20:00 |
| 20:00–20:40 | Preparar ZIP local y descarga | `bug-report.md` y `repro.spec.ts` en un archivo generado por el navegador |
| 20:40–21:20 | Pruebas unitarias, E2E y manuales | Evidencia de los tres ejemplos |
| 21:20–22:00 | README, revisión de seguridad y deploy | Entregables claros y URL verificada |
| 22:00–22:30 | Grabar demo | Video de 4 minutos |
| 22:30–23:30 | Subir video y completar entrega | Enlaces comprobados con margen |
| 23:30–23:59 | Reserva final | Resolver bloqueos críticos; no añadir features |

El plan prioriza el flujo vertical y el envío. Ajustar bloques a la hora real; no desplazar el congelamiento ni el deadline.

## Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Bedrock sin cuota/acceso | Miguel ya confirmó el modelo en `us-east-1`; validar invocación con rol nuevo temprano. Si falla, no gastar más de un bloque de timebox; registrar bloqueo y reducir demo a evidencia disponible. |
| CORS | Configurar Function URL para el dominio Amplify y probar preflight desde navegador temprano. |
| JSON roto | Parseo robusto y un solo reintento; error 500 genérico después. |
| Timeout Lambda | Configurar hasta 60 s, limitar salida del modelo y probar la latencia desde la UI. |
| Deadline | Hello E2E primero; recortar estilo y mejoras antes de perder URL pública, pruebas o video. |
