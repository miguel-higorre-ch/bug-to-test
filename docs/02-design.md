# Diseño — Bug-to-Test

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> A[React + Vite + TypeScript + Tailwind<br/>AWS Amplify]
  A -->|POST /generate| L[Lambda Node.js 20<br/>Function URL]
  L -->|Converse API| B[Amazon Bedrock<br/>Nova 2 Lite]
  L -.->|Integración pendiente de contrato| S[(S3 privado)]
  A -.->|URL prefirmada pendiente| S
```

## Secuencia: generar y descargar

```mermaid
sequenceDiagram
  actor U as Usuario
  participant UI as Frontend Amplify
  participant L as Lambda Function URL
  participant B as Bedrock Converse
  participant S as S3 privado
  U->>UI: Escribe bug y pulsa Generar
  UI->>L: POST /generate {input, mode}
  L->>L: Validar tipo, longitud y mode
  L->>B: Prompt del sistema + reporte
  B-->>L: Texto JSON
  L->>L: Parsear (un reintento), ejecutar Quality Gate
  L-->>UI: 200 JSON con reporte, test y gate
  UI-->>U: Mostrar resultado
  Note over U,S: Descarga pendiente: el contrato no define cómo entregar la URL prefirmada.
```

La entrega del `.zip` en S3 requiere resolver cómo recibe el frontend una URL prefirmada. No agregar una ruta ni un campo de respuesta hasta registrar el cambio de contrato en la fuente de verdad. No hacer público el bucket.

## Árbol de componentes React

```text
App
├── BugInput
│   ├── ModeSelector
│   ├── ExampleButtons
│   ├── BugTextarea
│   └── GenerateButton
├── ErrorMessage
└── ResultPanel
    ├── ResultTabs (Reporte | Test | Preguntas pendientes)
    ├── ReportView
    ├── TestView (copiar)
    ├── MissingInfoView
    ├── QualityGateBadge (detalle de checks)
    └── DownloadZipButton
```

## Prompt y parseo

- Instrucciones del sistema en español; salida exclusivamente JSON con los campos del contrato.
- No inventar datos: dejar valores desconocidos explícitos y listarlos en `missing_info`.
- Generar test Playwright TypeScript de máximo 40 líneas, al menos un `expect`, selectores semánticos (`getByRole`, `getByLabel`, `getByTestId`) y aserción que detecte el bug. Para `mode=api`, usar fixture `request`.
- Parseo: quitar fences Markdown opcionales, `JSON.parse`, validar campos requeridos. Ante fallo, una sola nueva llamada pidiendo corregir formato JSON; si falla de nuevo, log interno sin datos sensibles y responder 500 genérico.

## Linter

`lint(code)` devuelve `{ passed, total, checks }`; `total` es 5. Cada check tiene nombre estable y booleano `ok`. Verifica `expect(`, ausencia de `waitForTimeout`, `Math.random`/`Date.now`, XPath/selectores CSS frágiles, y `await` en acciones asíncronas como advertencia. No ejecuta código ni consulta al modelo. La API incluye su resultado en `quality_gate`.

## Errores

| Caso | Respuesta/comportamiento |
|---|---|
| Entrada ausente, inválida o >4000 | 400 y mensaje español fijo |
| Bedrock, parseo o error interno | Log seguro en CloudWatch; 500 genérico |
| CORS/preflight | Configurarlo en Function URL para el origen Amplify; no duplicar cabeceras manualmente |
| S3/descarga | Función bloqueada hasta resolver entrega de URL en contrato; bucket privado y URL de duración breve |
| Red/UI | Mantener entrada, permitir reintento y comunicar el fallo en español |

## IAM mínimo

Crear un rol nuevo para Lambda. Permitir `bedrock:InvokeModel` únicamente sobre el recurso del modelo/inference profile usado y `s3:PutObject`, `s3:GetObject` solo sobre `arn:aws:s3:::<bucket-del-proyecto>/*`. El rol no requiere permisos de lectura de bucket ni acceso a otros servicios para el flujo de aplicación. Sustituir el marcador al desplegar; no guardar ARN reales en el repositorio. Mantener S3 Block Public Access.

## Wireframe

```text
+------------------------------------------------------+
| Bug-to-Test                         Modo: [UI | API] |
| El bug nace con un test ejecutable.                  |
| [Carrito] [POST /users] [Guardar móvil]              |
| Describe el bug                                      |
| +--------------------------------------------------+ |
| |                                                  | |
| +--------------------------------------------------+ |
| 0 / 4000                              [Generar]     |
|                                                      |
| [Reporte] [Test] [Preguntas pendientes]              |
| Severidad · Pasos · Esperado / Actual                |
| Quality Gate: 5/5                     [Descargar ZIP]|
+------------------------------------------------------+
```
