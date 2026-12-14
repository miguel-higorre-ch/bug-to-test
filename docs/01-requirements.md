# Requisitos — Bug-to-Test

## Requisitos funcionales

### RF-01 — Generar reporte y prueba (Must)

**Dado** un bug válido y un modo UI o API, **cuando** el usuario pulsa «Generar», **entonces** el sistema envía `POST /generate` y presenta el resultado conforme al contrato de `00-fuente-de-verdad.md`.

### RF-02 — Validar la entrada (Must)

**Dado** un texto vacío, no textual o mayor a 4000 caracteres, **cuando** se intenta generar, **entonces** la interfaz lo impide o la API responde `400 { "error": "Entrada inválida" }` sin llamar a Bedrock.

### RF-03 — Informar datos faltantes (Must)

**Dado** que faltan detalles del entorno o reproducción, **cuando** Bedrock genera el reporte, **entonces** los enumera en `missing_info` en vez de inventarlos.

### RF-04 — Evaluar el test generado (Must)

**Dado** el texto TypeScript generado, **cuando** corre el Quality Gate, **entonces** devuelve cuatro checks puntuables y el aviso de `await` con nombres estables.

### RF-05 — Ofrecer ejemplos (Should)

**Dado** que el usuario abre la pantalla, **cuando** elige uno de los tres ejemplos definidos en la fuente de verdad, **entonces** se carga su texto en la entrada.

### RF-06 — Descargar artefacto (Should; bloqueado por decisión de contrato)

**Dado** un resultado generado, **cuando** el usuario solicita descargar el `.zip`, **entonces** recibe un archivo con `bug-report.md` y `repro.spec.ts` desde S3 privado vía URL prefirmada.

La forma de entregar la URL prefirmada al cliente no está en el contrato actual; cerrar esa decisión en la fuente de verdad antes de implementar RF-06.

### RF-07 — Mostrar errores recuperables (Must)

**Dado** un error de validación, red, Bedrock o generación, **cuando** falla una solicitud, **entonces** se muestra un mensaje claro en español y no se exponen detalles internos.

## Requisitos no funcionales

- **RNF-01 — Latencia:** para solicitudes válidas que terminan correctamente, objetivo p95 ≤30 s; Lambda tiene timeout máximo configurado de 60 s. Si no se cumple, mostrar error recuperable.
- **RNF-02 — Responsive:** pantalla usable desde 360 px de ancho hasta escritorio, sin desplazamiento horizontal de página.
- **RNF-03 — Accesibilidad básica:** etiquetas asociadas, controles operables con teclado, foco visible, contraste legible y errores anunciables mediante región accesible.
- **RNF-04 — Seguridad:** no registrar secretos ni incluirlos en el repo; no aceptar entrada >4000; bucket S3 privado; permisos IAM mínimos; solo datos de prueba.
- **RNF-05 — Disponibilidad:** frontend público por Amplify y backend por Function URL con CORS limitado al dominio publicado.
- **RNF-06 — Mantenibilidad:** TypeScript en frontend, módulos simples en backend, commits Conventional Commits y estado documentado.

## Matriz de trazabilidad RF → componente → prueba

| Requisito | Componente | Prueba/evidencia |
|---|---|---|
| RF-01 | UI, `POST /generate`, Lambda/Bedrock | E2E smoke de generación; respuesta valida contrato |
| RF-02 | Textarea y validador Lambda | Casos unitarios límite 0, 4000 y 4001; E2E de contador |
| RF-03 | Prompt del sistema y vista de preguntas | Caso manual con información faltante |
| RF-04 | `backend/lint.mjs` y badge de gate | Vitest para cada regla y resultado agregado |
| RF-05 | Selector de ejemplos | E2E: cada botón rellena la entrada |
| RF-06 | Lambda, S3 y acción de descarga (pendiente de contrato) | E2E de descarga y contenido del ZIP, después de cerrar contrato |
| RF-07 | Manejadores de error UI/Lambda | Vitest para 400/500; E2E simula fallo de red |
