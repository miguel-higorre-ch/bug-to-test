# Guion de demo — objetivo 4:00 (máximo 5:00)

**Regla dura:** un video de más de 5:00 descalifica. Objetivo 4:00; dejar 1:00 de margen.
**Requisito de contenido:** objetivos, componentes principales, servicios AWS, diagrama y demo funcional.

## Primeros 30 segundos — texto literal

> **0:00–0:10 — Problema:** «Los bugs llegan incompletos: una frase, una captura y pocos pasos. QA y desarrollo pierden tiempo reconstruyendo el contexto y escribiendo la prueba.»
>
> **0:10–0:30 — Propuesta de valor:** «Bug-to-Test convierte una descripción en lenguaje natural, sin código fuente, en un reporte estructurado y una prueba Playwright ejecutable: el bug nace con un test. Un Quality Gate determinista detecta selectores frágiles y patrones inestables antes de la revisión.»

Leer a ritmo normal, sin prisa. Son 62 palabras: a 130 palabras/minuto ocupan ~29 segundos. Si se pasa de 0:30, acortar la segunda frase quitando «sin código fuente». No empezar con la arquitectura: primero el problema y el valor.

## Guion por secciones

| Tiempo | Sección | Qué mostrar | Qué decir / acción |
|---|---|---|---|
| 0:00–0:30 | Problema + propuesta de valor | Hero de la app o slide de título | Las dos frases literales de arriba. |
| 0:30–0:50 | Arquitectura y servicios AWS | Diagrama del README (Mermaid) o slide equivalente | «La UI está en **AWS Amplify**. Una función **AWS Lambda**, Node.js 22 con Function URL, llama a **Amazon Bedrock**, modelo **Nova 2 Lite**, mediante la **Converse API**. El Quality Gate corre en la Lambda y es determinista. El ZIP se genera en el navegador: no usamos S3.» |
| 0:50–1:40 | Demo carrito (UI) | URL pública → ejemplo «Shopping cart total» → «Generate executable test» → resultado | «Este es el flujo completo: describo el bug, elijo UI testing y genero.» Mientras espera: «La Lambda valida la entrada y llama a Bedrock.» Al mostrar: «El reporte trae análisis, esperado vs. actual, pasos y el test.» Señalar el Quality Gate: «Revisa cuatro reglas bloqueantes; si algo falla, el resultado queda en **Draft**.» Si sale 3/4, nombrar la regla fallida (en nuestras pruebas fue «Uses semantic selectors» por CSS frágiles) y decir: «El gate detectó esta regla; por eso no lo marcamos como listo». |
| 1:40–2:15 | Demo API | Ejemplo «Unexpected API error» → generar en modo API → resultado | «El mismo flujo genera una prueba de API con el fixture `request` y una aserción de status.» Mostrar `missing_info`. |
| 2:15–2:45 | Demo móvil | Ejemplo «Mobile save button» → generar → readiness y missing info | «Cuando faltan URL, navegador o sistema operativo, no los inventa: los lista como missing information y la readiness baja a **Needs configuration**.» |
| 2:45–3:05 | Descarga | «Download .zip» → abrir `bug-report.md` y `repro.spec.ts` | «El ZIP se genera en el navegador e incluye el reporte y el test.» |
| 3:05–3:30 | Validación del test | Terminal en el repo: `npx playwright test --list e2e/demo-generated.spec.ts` | «No ejecutamos contra una app real en esta demo; validamos que Playwright reconoce el test generado. Ejecutarlo contra la app objetivo es el siguiente paso.» |
| 3:30–3:50 | Cierre | README con URL y repo, o diagrama si sigue visible | «Bug-to-Test reduce la ambigüedad y entrega una prueba verificable: el bug nace con un test. La demo y el código están en el README.» |
| 3:50–4:00 | Buffer | — | Silencio o despedida breve. No añadir contenido nuevo. |

**Total:** 4:00. **Máximo absoluto:** 5:00.

## Antes de grabar

- Abrir la URL pública en una ventana de incógnito: `https://main.d1czw7qrqc2f4t.amplifyapp.com`.
- Cerrar la consola de AWS y el correo; ocultar marcadores y notificaciones. No mostrar Function URL, ARN, account ID, correo ni claves.
- Usar solo los tres ejemplos ficticios; no pegar datos personales ni de producción.
- Grabar a 1080p, zoom del navegador al 100–125 %, micrófono probado y notificaciones silenciadas.
- Tener abiertos el diagrama de arquitectura, el repo y una terminal en la raíz del proyecto.
- Guardar el `repro.spec.ts` descargado como `e2e/demo-generated.spec.ts` para el segmento de validación.
- Ensayar una generación antes: Bedrock tarda unos segundos; usar la espera para narrar.
- Si el Quality Gate sale 3/4 y marca Draft, explicarlo como el gate detectando selectores frágiles; no ocultarlo ni regrabar hasta obtener 4/4.
- Si una llamada en vivo falla, mostrar una captura de respaldo y decir que es un respaldo; no fingir una ejecución.

## Verificación final del video

- Duración ≤ 5:00 (objetivo 4:00).
- Nombra **AWS Amplify**, **AWS Lambda** y **Amazon Bedrock**; menciona Nova 2 Lite y Converse API.
- Muestra el diagrama de arquitectura.
- No muestra claves, ARN, correo, account ID ni Function URL.
- El enlace abre en incógnito sin iniciar sesión.
- Completar `docs/SUBMISSION-CHECKLIST.md` antes de enviar.
