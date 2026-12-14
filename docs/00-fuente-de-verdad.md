# Bug-to-Test — fuente de verdad

Este documento manda si otro documento contradice estas decisiones. Registrar aquí cualquier cambio antes de implementarlo.

## Producto

**Bug-to-Test** convierte una descripción de bug en un reporte claro y una prueba Playwright ejecutable: **el bug nace con un test ejecutable**. Ayuda a desarrolladores y profesionales de QA a convertir reportes incompletos en pasos reproducibles y pruebas que detecten el bug.

## Decisiones cerradas

- Frontend React + Vite + TypeScript + Tailwind en AWS Amplify.
- Backend AWS Lambda, Node.js 20, Function URL.
- Amazon Bedrock Converse API, Nova 2 Lite, región `us-east-1`; `MODEL_ID=amazon.nova-2-lite-v1:0` (probado por Miguel).
- S3 privado almacena el `.zip`; el cliente lo descarga con URL prefirmada.
- Sin base de datos, sin login. Crear Lambda, Amplify y rol IAM nuevos para este proyecto; no reutilizar código de otros proyectos.
- El modelo no debe inventar datos: lo desconocido va a `missing_info`.

## Alcance

**IN:** entrada de bug de hasta 4000 caracteres; modo UI o API; reporte estructurado; test Playwright TypeScript; Quality Gate determinista; tres ejemplos precargados; descarga de `.zip` con `bug-report.md` y `repro.spec.ts`.

**OUT:** cuentas/login, persistencia de reportes, base de datos, gestión de proyectos, edición colaborativa y funcionalidades no descritas en este contrato.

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

**Pendiente de cerrar antes de implementar la descarga:** el contrato no define cómo llega la URL prefirmada al navegador. No añadir campos ni rutas sin registrar la decisión aquí. Mantener RF-06 bloqueado hasta resolverlo.

## Quality Gate (determinista, sin LLM)

1. Al menos un `expect(`.
2. No contiene `waitForTimeout`.
3. No contiene `Math.random` ni `Date.now`.
4. No usa XPath ni selectores CSS frágiles.
5. Las acciones asíncronas usan `await` (aviso no puntuable).

## Ejemplos precargados

1. El total del carrito queda negativo al quitar un artículo con descuento.
2. `POST /users` responde 500 cuando el correo ya existe; se espera 409.
3. En móvil, «Guardar» no responde cuando el campo requerido está vacío.

## Criterio del jurado → evidencia concreta

| Criterio | Evidencia |
|---|---|
| Impacto 25% | Reporte reproducible y test listo para ejecutar que reduce el trabajo manual de QA/dev. |
| Innovación 25% | Conversión de texto a test más Quality Gate determinista y `missing_info` contra invenciones. |
| AWS 35% | Diagrama y demo del flujo Amplify → Lambda → Bedrock Converse; S3 privado para el `.zip`. |
| Entregables 15% | Repositorio y README claros, demo pública, tests y video de máximo 5 minutos. |

## Restricciones

- Deadline 11:59 PM BOT; congelamiento de funcionalidades 8:00 PM. Priorizar el flujo público funcional.
- Cuenta AWS Free Tier: vigilar cuota, costos y límites; no crear AWS Organization.
- Nunca guardar secretos, ARN reales, IDs de cuenta ni datos personales en el repo, logs visibles o demo. Usar solo datos públicos/de prueba.
- Function URL limita entrada a 4000 caracteres; CORS solo para el origen de Amplify cuando se conozca.

## Glosario

- **Quality Gate:** comprobaciones estáticas del test generado.
- **`missing_info`:** datos necesarios que el reporte original no proporciona.
- **Function URL:** endpoint HTTPS de Lambda.
- **URL prefirmada:** acceso temporal a un objeto privado de S3.

## Registro de cambios

| Fecha y hora BOT | Cambio |
|---|---|
| 2026-12-14 17:58 | Especificación inicial; se fija `MODEL_ID` confirmado y recursos AWS nuevos. Se interpreta `quality_gate.total` como 5 por las cinco reglas enumeradas. |
| 2026-12-14 18:18 | `quality_gate.total` queda en 4: `await` se conserva como aviso no puntuable para concordar con el resultado 4/4 del contrato. |
