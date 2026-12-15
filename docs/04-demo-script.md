# Guion de demo — 4:00

| Tiempo | Escena y texto/acción |
|---|---|
| 0:00–0:25 | **Problema:** «Los bugs llegan como descripciones incompletas. Bug-to-Test convierte ese reporte en pasos reproducibles y una prueba Playwright: el bug nace con un test ejecutable.» |
| 0:25–0:55 | **Arquitectura:** mostrar diagrama. «La UI está en AWS Amplify; una Lambda Node.js 22 recibe la Function URL y llama a Amazon Bedrock Converse API con Nova 2 Lite. El ZIP se genera en el navegador.» |
| 0:55–1:35 | **Ejemplo carrito:** elegir «Shopping cart total», generar y mostrar Bug analysis, Expected vs actual, pasos, Test scenario, script y Quality Gate. |
| 1:35–2:05 | **Ejemplo API:** cargar «Unexpected API error» (`GET /users` devuelve 500); generar en modo API y señalar `request`/aserción. |
| 2:05–2:35 | **Ejemplo móvil:** cargar «Mobile save button»; mostrar `Needs configuration` y `missing_info` al faltar entorno. |
| 2:35–2:55 | **Descarga:** pulsar «Download .zip» y abrir `bug-report.md` y `repro.spec.ts`. |
| 2:55–3:35 | **Ejecución:** en terminal, ejecutar el test generado contra la app de prueba y mostrar que reproduce el bug. Mantener visibles solo datos públicos/de prueba. |
| 3:35–4:00 | **Cierre:** «El resultado reduce ambigüedad y entrega una prueba verificable. El Quality Gate señala problemas antes de que el test llegue al equipo.» |

**Preparación:** abrir la URL pública `https://main.d1czw7qrqc2f4t.amplifyapp.com` y una terminal antes de grabar; tener un bug reproducible, dependencias instaladas y la app de prueba disponible. Si una llamada en vivo falla, no fingirla: mostrar resultado previamente generado y explicar que es una captura de respaldo. Si el Quality Gate sale 3/4 y marca Draft, mostrarlo como el gate detectando selectores frágiles, no ocultarlo. Video máximo 5 minutos.
