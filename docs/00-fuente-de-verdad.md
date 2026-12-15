# Bug-to-Test — fuente de verdad

Este documento manda si otro documento contradice estas decisiones. Registrar aquí cualquier cambio antes de implementarlo.

## Producto

**Bug-to-Test** convierte una descripción de bug en un reporte claro y una prueba Playwright ejecutable: **el bug nace con un test ejecutable**. Ayuda a desarrolladores y profesionales de QA a convertir reportes incompletos en pasos reproducibles y pruebas que detecten el bug.

## Decisiones cerradas

- Frontend React + Vite + TypeScript + Tailwind en AWS Amplify.
- Backend AWS Lambda, Node.js 22, Function URL.
- Amazon Bedrock Converse API, Nova 2 Lite, región `us-east-1`; `MODEL_ID=us.amazon.nova-2-lite-v1:0` (inference profile regional; el ID base no admite on-demand en esta cuenta).
- Para el MVP, generar el `.zip` en el navegador con `bug-report.md` y `repro.spec.ts`; no usar S3 ni ampliar el contrato de API.
- Sin base de datos, sin login. Crear Lambda, Amplify y rol IAM nuevos para este proyecto; no reutilizar código de otros proyectos.
- El modelo no debe inventar datos: lo desconocido va a `missing_info`.

## Alcance

**IN:** entrada de bug de hasta 4000 caracteres; interfaz en inglés; entrada por descripción natural o ticket pegado; modo UI o API; contexto opcional (URL, entorno, navegador/dispositivo, mensaje de error y notas) compuesto dentro de `input` sin ampliar el contrato; reporte estructurado; test Playwright TypeScript; Quality Gate determinista; tres ejemplos precargados; descarga de `.zip` con `bug-report.md` y `repro.spec.ts`.

**OUT:** cuentas/login, persistencia de reportes, base de datos, gestión de proyectos, edición colaborativa, importación de especificaciones OpenAPI (requiere backend nuevo; la UI lo declara no disponible) y funcionalidades no descritas en este contrato.

## Contrato de API

`POST /generate`

```json
{ "input": "texto del bug (máx. 4000 caracteres)", "mode": "ui | api" }
```

`mode` puede omitirse y entonces vale `ui`. Respuesta `200`:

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

`quality_gate.total` cuenta las cuatro reglas bloqueantes; el ejemplo muestra 4/4. `checks` también incluye el aviso no puntuable de uso de `await`. Errores: `400 { "error": "Entrada inválida" }`; `500 { "error": "No se pudo generar. Intenta de nuevo." }`. Respuestas JSON con `Content-Type: application/json`.

## Quality Gate (determinista, sin LLM)

1. Al menos un `expect(`.
2. No contiene `waitForTimeout`.
3. No contiene `Math.random` ni `Date.now`.
4. No usa XPath ni selectores CSS frágiles.
5. Las acciones asíncronas usan `await` (aviso no puntuable).

## Ejemplos precargados

1. Shopping cart total: el total no se recalcula al poner la cantidad en cero.
2. Unexpected API error: `GET /users` responde 500 cuando se espera 200.
3. Mobile save button: en móvil, «Save» no responde con el campo requerido vacío.

## Criterio del jurado → evidencia concreta

| Criterio | Evidencia |
|---|---|
| Impacto 25% | Reporte reproducible y test listo para ejecutar que reduce el trabajo manual de QA/dev. |
| Innovación 25% | Conversión de texto a test más Quality Gate determinista y `missing_info` contra invenciones. |
| AWS 35% | Diagrama y demo del flujo Amplify → Lambda → Bedrock Converse. |
| Entregables 15% | Repositorio y README claros, demo pública, tests y video de máximo 5 minutos. |

## Restricciones

- Deadline 11:59 PM BOT; congelamiento de funcionalidades 8:00 PM. Priorizar el flujo público funcional.
- Cuenta AWS Free Tier: vigilar cuota, costos y límites; no crear AWS Organization.
- Nunca guardar secretos, ARN reales, IDs de cuenta ni datos personales en el repo, logs visibles o demo. Usar solo datos públicos/de prueba.
- Function URL limita entrada a 4000 caracteres; CORS restringido a los orígenes públicos de Amplify.

## Glosario

- **Quality Gate:** comprobaciones estáticas del test generado.
- **`missing_info`:** datos necesarios que el reporte original no proporciona.
- **Function URL:** endpoint HTTPS de Lambda.

## Registro de cambios

| Fecha y hora BOT | Cambio |
|---|---|
| 2026-12-14 17:58 | Especificación inicial; se fija `MODEL_ID` confirmado y recursos AWS nuevos. Se interpreta `quality_gate.total` como 5 por las cinco reglas enumeradas. |
| 2026-12-14 18:18 | `quality_gate.total` queda en 4: `await` se conserva como aviso no puntuable para concordar con el resultado 4/4 del contrato. |
| 2026-12-14 18:27 | Se recorta S3 del MVP: el ZIP se genera en el navegador; no se añade campo ni ruta a la API. |
| 2026-12-14 19:40 | Se aplica `docs/improvements/web-ui-improvements.md`: UI en inglés, componentes reutilizables, entrada por descripción o ticket, contexto opcional compuesto en `input`, estado de generación honesto, resultados por secciones con readiness derivado y visor de código con copiar/descargar. El prompt y los nombres de checks del Quality Gate pasan a inglés; los mensajes del contrato API siguen en español. OpenAPI queda fuera de alcance. |
| 2026-12-14 19:55 | Se publica el README final en inglés para el jurado, con capturas reales, arquitectura Mermaid, tabla de servicios AWS, casos de uso, guía local/deploy, limitaciones y seguridad. Los documentos internos permanecen en español. |
| 2026-12-14 20:15 | Para el despliegue se migra Lambda a Node.js 22 (Node.js 20 está deprecated) y se fija `MODEL_ID=us.amazon.nova-2-lite-v1:0`. El ID base `amazon.nova-2-lite-v1:0` fue rechazado para on-demand; el inference profile regional respondió `BEDROK_OK` en `us-east-1`. |
| 2026-12-14 21:15 | Se despliega el MVP en AWS: Amplify con GitHub App (rama `main`, Node.js 22), Lambda Node.js 22 con Function URL, CORS restringido al dominio de Amplify, Bedrock Nova 2 Lite con inference profile y presupuesto de $10/mes. Demo pública: `https://main.d1czw7qrqc2f4t.amplifyapp.com`. El smoke real del carrito devolvió Quality Gate 3/4 y el test generado fue aceptado por Playwright; el gate marcó Draft por selectores CSS. |
| 2026-12-14 21:20 | Se verifican los tres ejemplos precargados contra el modelo real por Function URL y UI: carrito 3/4 (falla «Uses semantic selectors», Draft), API 4/4 y móvil 4/4/3/4. Los tres tests generados son aceptados por `playwright test --list`; la variación entre invocaciones se registra como comportamiento esperado del modelo y valor del gate. |
