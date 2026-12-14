# Guion de demo — 4:00

| Tiempo | Escena y texto/acción |
|---|---|
| 0:00–0:25 | **Problema:** «Los bugs llegan como descripciones incompletas. Bug-to-Test convierte ese reporte en pasos reproducibles y una prueba Playwright: el bug nace con un test ejecutable.» |
| 0:25–0:55 | **Arquitectura:** mostrar diagrama. «La UI está en AWS Amplify; una Lambda Node.js 20 recibe la Function URL y llama a Amazon Bedrock Converse API con Nova 2 Lite. El ZIP se genera en el navegador.» |
| 0:55–1:35 | **Ejemplo carrito:** elegir el ejemplo de total negativo, generar, mostrar reporte, test y Quality Gate. |
| 1:35–2:05 | **Ejemplo API:** cargar POST `/users` que devuelve 500 en vez de 409; cambiar modo a API, generar y señalar `request`/aserción. |
| 2:05–2:35 | **Ejemplo móvil:** cargar el botón Guardar que no responde con campo vacío; mostrar `missing_info` si falta entorno. |
| 2:35–2:55 | **Descarga:** pulsar Descargar ZIP y abrir `bug-report.md` y `repro.spec.ts`. |
| 2:55–3:35 | **Ejecución:** en terminal, ejecutar el test generado contra la app de prueba y mostrar que reproduce el bug. Mantener visibles solo datos públicos/de prueba. |
| 3:35–4:00 | **Cierre:** «El resultado reduce ambigüedad y entrega una prueba verificable. El Quality Gate señala problemas antes de que el test llegue al equipo.» |

**Preparación:** abrir la URL pública y terminal antes de grabar; tener un bug reproducible, dependencias instaladas y la app de prueba disponible. Si una llamada en vivo falla, no fingirla: mostrar resultado previamente generado y explicar que es una captura de respaldo. Video máximo 5 minutos.
