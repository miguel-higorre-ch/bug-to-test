# Bug-to-Test

Bug-to-Test convierte una descripción de bug en un reporte estructurado y una prueba Playwright ejecutable: **el bug nace con un test ejecutable**.

## Alcance y arquitectura fija

- Frontend: React + Vite + TypeScript + Tailwind, desplegado en AWS Amplify.
- Backend: AWS Lambda, Node.js 22, expuesto mediante Function URL.
- IA: Amazon Bedrock Converse API, Nova 2 Lite; el identificador del modelo se configura con la variable de entorno `MODEL_ID`.
- MVP: generar el `.zip` en el navegador; no requiere S3 ni amplía el contrato de API.
- Región: `us-east-1`. Sin base de datos y sin login.
- `MODEL_ID` confirmado para el despliegue: `us.amazon.nova-2-lite-v1:0` (inference profile regional). El ID base `amazon.nova-2-lite-v1:0` fue rechazado por Bedrock para on-demand; el profile respondió correctamente en `us-east-1`.
- Los recursos de Bug-to-Test aún no existen: crear Lambda, Amplify y rol IAM nuevos para este proyecto. No reutilizar código de otros proyectos.
- Desarrollador: Miguel, Senior QA/SDET. Deadline: 11:59 PM BOT; congelamiento de funcionalidades a las 8:00 PM.

## Contrato fijo de API

`POST /generate`

Entrada:
```json
{ "input": "texto del bug (máx. 4000 caracteres)", "mode": "ui | api" }
```

Respuesta `200`:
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

`quality_gate.total` cuenta las cuatro reglas bloqueantes. La regla de `await` es un aviso incluido en `checks`, no suma al total.

Errores: `400 { "error": "Entrada inválida" }`; `500 { "error": "No se pudo generar. Intenta de nuevo." }`.

## Quality Gate

Reglas deterministas, sin LLM:

1. El test contiene al menos un `expect(`.
2. No usa `waitForTimeout`.
3. No usa `Math.random` ni `Date.now`.
4. No usa XPath ni selectores CSS frágiles.
5. Las acciones usan `await` (aviso no puntuable).

## Protocolo de relevo

Al empezar, leer `AGENTS.md`, `docs/00-fuente-de-verdad.md`, `docs/STATE.md` y `docs/05-tasks.md`; ejecutar `git log --oneline -10` y `git status`.

Al terminar, actualizar `docs/STATE.md` y `docs/05-tasks.md`, y hacer commit. Nunca dejar trabajo terminado sin commit.

## Convenciones

- Código, nombres de identificadores/archivos y commits en inglés.
- Commits con Conventional Commits.
- Documentos internos en español; README y UI en inglés (decisión registrada en `docs/improvements/web-ui-improvements.md`).
- Preferir soluciones simples que funcionen sobre abstracciones innecesarias.

## Reglas duras

- No incluir secretos, credenciales, IDs de cuenta ni ARN reales en el repositorio.
- Usar solo datos públicos o de prueba; no incluir datos personales.
- No agregar funcionalidades fuera del alcance acordado.
- Respetar las decisiones cerradas y el contrato. Registrar cambios en la fuente de verdad antes de implementarlos.

## Definition of Done

- La solución funciona en la URL pública.
- Tiene una prueba asociada.
- No contiene secretos.
- README actualizado.
