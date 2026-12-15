# Diseño — Bug-to-Test

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> A[React + Vite + TypeScript + Tailwind<br/>AWS Amplify]
  A -->|POST /generate| L[Lambda Node.js 22<br/>Function URL]
  L -->|Converse API| B[Amazon Bedrock<br/>Nova 2 Lite]
```

## Secuencia: generar y descargar

```mermaid
sequenceDiagram
  actor U as Usuario
  participant UI as Frontend Amplify
  participant L as Lambda Function URL
  participant B as Bedrock Converse
  U->>UI: Escribe bug y pulsa Generate executable test
  UI->>L: POST /generate {input, mode}
  L->>L: Validar tipo, longitud y mode
  L->>B: Prompt del sistema + reporte
  B-->>L: Texto JSON
  L->>L: Parsear (un reintento), ejecutar Quality Gate
  L-->>UI: 200 JSON con reporte, test y gate
  UI-->>U: Mostrar resultado
  Note over U,UI: El navegador genera el ZIP a partir del resultado recibido.
```

La descarga usa una librería ZIP ligera en el navegador y no modifica el contrato API.

## Árbol de componentes React

```text
App
├── HeroSection
├── TestModeSelector
├── ExampleScenarios
├── InputMethodSelector
├── BugDescriptionForm
├── AdditionalContextSection
├── GenerateTestButton
├── GenerationProgress
└── ResultView
    ├── BugAnalysis
    ├── ExpectedVsActual
    ├── ReproductionSteps
    ├── TestScenario
    ├── GeneratedCodeViewer (copy + download)
    ├── TestReadinessIndicator
    ├── MissingInformation
    └── QualityGatePanel
```

El contexto opcional (URL, entorno, navegador/dispositivo, error y notas) se compone como texto dentro de `input`; no se añaden campos ni rutas al contrato.

## Prompt y parseo

- Instrucciones del sistema en inglés; salida exclusivamente JSON con los campos del contrato y contenido en inglés.
- No inventar datos: dejar valores desconocidos explícitos y listarlos en `missing_info`.
- Si la entrada es un ticket pegado, extraer los detalles del bug e ignorar metadatos del ticket.
- Generar test Playwright TypeScript de máximo 40 líneas, al menos un `expect`, selectores semánticos (`getByRole`, `getByLabel`, `getByTestId`) y aserción que detecte el bug. Para `mode=api`, usar fixture `request`.
- Parseo: quitar fences Markdown opcionales, `JSON.parse`, validar campos requeridos. Ante fallo, una sola nueva llamada pidiendo corregir formato JSON; si falla de nuevo, log interno sin datos sensibles y responder 500 genérico.

## Linter

`lint(code)` devuelve `{ passed, total, checks }`; `total` es 4 checks puntuables. Cada check tiene nombre estable y booleano `ok`. El array incluye además la comprobación de `await` como aviso no puntuable. No ejecuta código ni consulta al modelo. La API incluye su resultado en `quality_gate`.

## Errores

| Caso | Respuesta/comportamiento |
|---|---|
| Entrada ausente, inválida o >4000 | 400 y mensaje español fijo del contrato; la UI muestra un mensaje en inglés |
| Bedrock, parseo o error interno | Log seguro en CloudWatch; 500 genérico en español; la UI muestra un mensaje en inglés |
| CORS/preflight | Configurarlo en Function URL para el origen Amplify; no duplicar cabeceras manualmente |
| ZIP/descarga | El navegador crea el archivo localmente; se informa error recuperable si falla la generación |
| Red/UI | Mantener entrada, permitir reintento y comunicar el fallo en inglés |
| URL de aplicación inválida | Validación de campo en Additional context; no se envía la solicitud |
| OpenAPI | No soportado por el contrato actual; la UI lo declara y sugiere pegar la operación |

## IAM mínimo

Crear un rol nuevo para Lambda. Permitir `bedrock:InvokeModel` únicamente sobre el recurso del modelo/inference profile usado y CloudWatch Logs para que Lambda escriba sus logs. El MVP no requiere permisos S3. No guardar ARN reales en el repositorio.

## Wireframe

```text
+----------------------------------------------------------+
| Bug-to-Test                            AI-powered QA      |
|                                                          |
| From bug report to executable test.                      |
| Describe the issue...                                    |
| [Playwright] [REST API] [AI-powered analysis]            |
|                                                          |
| 01 Choose your test type                                 |
| [Web UI testing]              [API testing]              |
|                                                          |
| 02 Describe the issue                                    |
| [Shopping cart] [API error] [Mobile save]                |
| [Bug description | Ticket or bug report]                 |
| +------------------------------------------------------+ |
| | Describe the bug...                                  | |
| +------------------------------------------------------+ |
| 138 / 4,000             Additional context (optional) v  |
|                                                          |
| [Generate executable test ->]                            |
+----------------------------------------------------------+

+----------------------------------------------------------+
| GENERATED RESULT                                         |
| Save button does not respond on mobile                   |
| [Web UI testing] [Needs configuration]                   |
| [Edit details]                   [Download .zip]          |
|                                                          |
| Bug analysis          | Test readiness                  |
| Expected / actual     | Missing information             |
| Reproduction steps    | Quality Gate 4/4                |
| Test scenario         |                                 |
| Generated script      |                                 |
+----------------------------------------------------------+
```
