# Checklist de envío — Bug-to-Test

**Deadline:** 2026-12-14 23:59 BOT (UTC-4). **Enviar antes de 23:29 BOT** para tener 30 minutos de margen.
**Estado:** 2026-12-14 21:25 BOT. Las casillas marcadas ya tienen evidencia; las pendientes son acciones humanas antes de enviar.

## Checklist

- [x] **Repo público con código y README.**
  - Evidencia: https://github.com/miguel-higorre-ch/bug-to-test — visibilidad `PUBLIC`, rama `main`.
  - El README incluye one-liner, demo, problema/solución, capturas, arquitectura Mermaid, tabla de servicios AWS, casos de uso, ejecución local, despliegue, limitaciones y seguridad.
  - Verificación: abrir el repo en una ventana de incógnito sin sesión de GitHub; comprobar que el README y `docs/DEPLOY.md` cargan.

- [ ] **URL de demo pública verificada en incógnito y en móvil.**
  - URL: https://main.d1czw7qrqc2f4t.amplifyapp.com
  - Ya verificado automáticamente: contexto Chromium limpio (sin cookies ni sesión), carga y generación reales; 320/390/768 px sin overflow horizontal ni errores de consola; CORS restringido al dominio de Amplify.
  - Falta la pasada manual: abrir en una ventana de incógnito real y en un teléfono, generar un ejemplo y confirmar que el resultado aparece.
  - Si falla: revisar que `VITE_API_URL` siga apuntando a la Function URL de Lambda (no a la URL de Amplify) y que el último build de Amplify esté en `SUCCEED`.

- [x] **Los 3 ejemplos funcionan en la URL pública.**
  - «Shopping cart total» (UI): Quality Gate 3/4, readiness **Draft**; el gate detectó selectores CSS frágiles.
  - «Unexpected API error» (API): Quality Gate 4/4.
  - «Mobile save button» (UI): 4/4 en la llamada directa y 3/4 en una ejecución posterior de la UI; la salida del modelo varía.
  - Los tres tests generados (26, 8 y 10 líneas) fueron aceptados por `npx playwright test --list`.
  - Evidencia completa: `docs/TEST-REPORT.md`.

- [ ] **Video de máximo 5 minutos (objetivo 4:00; más de 5:00 descalifica) mostrando objetivos, componentes principales y demo funcional.**
  - Guion: `docs/04-demo-script.md` (4:00 con 10 s de buffer).
  - Verificación: duración exacta en el editor y en la plataforma; si supera 4:30, recortar la demo API o el cierre, nunca la demo principal.
  - Regla dura: 5:00. No confiar en el contador del editor; comprobar el archivo final.

- [ ] **El video nombra explícitamente los servicios AWS y muestra el diagrama.**
  - Servicios que deben nombrarse: **AWS Amplify**, **AWS Lambda** (Node.js 22, Function URL) y **Amazon Bedrock** (Nova 2 Lite, Converse API).
  - Mostrar el diagrama de arquitectura del README o una diapositiva equivalente: Amplify → Lambda → Bedrock → Quality Gate → ZIP en el navegador.
  - Verificación: ver el segmento 0:30–0:50 del guion; si falta cualquiera de los tres servicios, regrabar ese segmento.

- [ ] **Sin información sensible a la vista (claves, ARN, correo, ID de cuenta).**
  - Antes de grabar: cerrar la consola de AWS, ocultar la barra de marcadores, no abrir el correo y no mostrar la Function URL ni variables de entorno con valores reales.
  - Usar solo los tres ejemplos ficticios; no pegar datos personales ni de producción.
  - Verificación: pausar el video en cada plano y revisar pestañas, barras, notificaciones y terminal; buscar `arn:`, `AKIA`, correos y números de 12 dígitos.
  - El repositorio ya fue escaneado: no contiene valores reales de correo, account ID, ARN ni Function URL; el único match de `arn:aws` es el patrón de búsqueda de `docs/PLAYBOOK.md`.

- [ ] **El video se subió y su enlace abre sin iniciar sesión.**
  - Subir a YouTube como «No listado» (o público) y copiar el enlace.
  - Verificación: abrir el enlace en incógnito y en el móvil; comprobar que no pide iniciar sesión, que el video se reproduce y que la duración visible es ≤ 5:00.

- [ ] **Envío completado con al menos 30 minutos de margen.**
  - Fecha límite: 23:59 BOT. **Enviar a más tardar 23:29 BOT.**
  - Verificación: guardar captura del formulario enviado y del correo/confirmación; comprobar que el formulario incluye el enlace del video y el repo público.

## Evidencia de verificación (2026-12-14)

- Repo: `main` con los últimos commits publicados; visibilidad pública confirmada.
- Demo: URL viva; smoke test con modelo real y los tres ejemplos.
- Tests: 17/17 Vitest, 11/11 Playwright; build y lint verdes.
- Seguridad: sin secretos, ARN, correo ni account ID en el repo; CORS limitado al dominio de Amplify.
- Presupuesto: $10/mes con alertas 50/80/100%; confirmar la suscripción desde el correo de AWS.

## Orden recomendado para el cierre

1. **21:30–21:45:** pasada manual en incógnito y móvil; confirmar los tres ejemplos.
2. **21:45–22:30:** grabar el video con el guion de 4:00.
3. **22:30–23:00:** editar, comprobar duración y revisar información sensible.
4. **23:00–23:15:** subir el video y verificar el enlace en incógnito.
5. **23:15–23:29:** completar el envío y guardar evidencia.
6. **23:29:** límite interno con 30 minutos de margen; **23:59:** deadline real.
