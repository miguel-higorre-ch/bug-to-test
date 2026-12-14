# STATE: Bug-to-Test
Última actualización: 2026-12-14 18:32 BOT por Codex

## Resumen
Backend Node.js 20 y los seis slices de UI implementados: resultado estructurado, Quality Gate, ejemplos, modo, ZIP local y UX accesible.
17 pruebas Vitest y `npm run build` pasan; despliegue público bloqueado por falta de remoto Git y sesión AWS.

## Hito actual
Frontend por slices implementado localmente; pendiente despliegue y verificación pública.

## Hecho
- Bootstrap de continuidad registrado en `01cb5dc`.
- Contexto AWS registrado en `66c996b`.
- Creados `00-fuente-de-verdad.md`, `01-requirements.md`, `02-design.md`, `03-methodology.md`, `04-demo-script.md` y `05-tasks.md`.
- Frontend scaffold con Tailwind v4, `.env.example`, Vitest, Playwright config, scripts y README base.
- Build verificado: `npm run build` pasó el 2026-12-14 a las 18:06 BOT.
- Implementados `backend/handler.mjs` y `backend/lint.mjs`, con 17 casos Vitest en `backend/lint.test.mjs` y `backend/handler.test.mjs`.
- `npm test` pasó desde `/backend` el 2026-12-14 a las 18:18 BOT y desde la raíz a las 18:19 BOT.
- Slice 1 UI implementado y commit `5af7617`; verificación local con build verde.
- Slice 2 UI implementado y commit `6798f33`; build verde.
- Slice 3 UI implementado y commit `68f9d06`; build verde.
- Slice 4 UI implementado: selector UI/API y botones de los tres ejemplos; `npm run build` pasó el 2026-12-14 a las 18:26 BOT.
- Slice 5 genera `bug-report.md` y `repro.spec.ts` en ZIP local; el recorte de S3 para el MVP está registrado en la fuente de verdad. Build pasó el 2026-12-14 a las 18:29 BOT.
- Slice 6 añade validación de 4000 caracteres, estados de carga, errores genéricos en español, feedback, tabulación por flechas y foco accesible; `npm run build` pasó el 2026-12-14 a las 18:32 BOT.

## En progreso
- Slices 1–6: código listo localmente; esperan deploy/verificación en Amplify con Lambda Function URL real.

## SIGUIENTE PASO EXACTO
Configurar un remoto Git y una sesión AWS autorizada; después crear los recursos Lambda/Amplify y desplegar el slice 1 para verificarlo en URL pública.

## Bloqueos / preguntas
- Lambda, Amplify y rol IAM propios del proyecto están pendientes; no reutilizar código de proyectos anteriores.
- No hay URL pública de demo; no se ha verificado el límite p95 de latencia objetivo.
- Despliegue AWS no ejecutado: recursos aún no existen y esta sesión no dispone de credenciales AWS.
- El repositorio no tiene remoto Git configurado; no fue posible hacer push a `main` ni desplegar mediante Amplify.

## Despliegue manual de Lambda (pendiente)

1. En `/backend`, ejecutar `npm ci --omit=dev` para instalar el SDK de Bedrock de producción.
2. Crear el ZIP desde esa carpeta para que los archivos queden en la raíz: `Compress-Archive -Path handler.mjs,lint.mjs,package.json,package-lock.json,node_modules -DestinationPath function.zip -Force`. Incluir `handler.mjs`, `lint.mjs`, `package.json`, `package-lock.json` y `node_modules/`; no incluir tests ni secretos.
3. Crear Lambda nueva en `us-east-1`, runtime Node.js 20, handler `handler.handler`, timeout 60 s y memoria 512 MB; cargar el ZIP.
4. Configurar variable de entorno `MODEL_ID=amazon.nova-2-lite-v1:0`.
5. Asignar un rol nuevo con trust para Lambda y permiso mínimo `bedrock:InvokeModel` solo sobre el recurso del modelo/inference profile usado. El MVP no requiere permisos S3. No guardar ARN reales en este repo.
6. Cuando esté lista la Lambda, crear Function URL con auth NONE y CORS limitado al dominio Amplify; guardar la URL pública en State.

## URLs y recursos (sin secretos)
- Repo: URL no disponible.
- Amplify: por crear.
- Lambda Function URL: por crear.

## Log de relevo
- 2026-12-14 18:32 BOT | Codex | Implementó slice 6 y dejó los seis slices locales completos; build verde | Configurar remoto y sesión AWS para desplegar y verificar la URL pública.
