# STATE: Bug-to-Test
Última actualización: 2026-12-14 18:26 BOT por Codex

## Resumen
Backend Node.js 20 y slices 1–4 de UI implementados: tabs, copia de test, Quality Gate, selector UI/API y tres ejemplos.
17 pruebas Vitest y `npm run build` pasan; despliegue público bloqueado por falta de remoto Git y sesión AWS.

## Hito actual
Frontend por slices; slice 1 implementado localmente, pendiente de despliegue público.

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

## En progreso
- Slices 1–4: código listo localmente; esperan deploy/verificación en Amplify con Lambda Function URL real.

## SIGUIENTE PASO EXACTO
Configurar un remoto Git y una sesión AWS autorizada; después crear los recursos Lambda/Amplify y desplegar el slice 1 para verificarlo en URL pública.

## Bloqueos / preguntas
- Lambda, Amplify y rol IAM propios del proyecto están pendientes; no reutilizar código de proyectos anteriores.
- No hay URL pública de demo; no se ha verificado el límite p95 de latencia objetivo.
- RF-06: el contrato no define cómo entregar la URL prefirmada al cliente; resolverlo antes de implementar descarga.
- Despliegue AWS no ejecutado: recursos aún no existen y esta sesión no dispone de credenciales AWS.
- El repositorio no tiene remoto Git configurado; no fue posible hacer push a `main` ni desplegar mediante Amplify.

## Despliegue manual de Lambda (pendiente)

1. En `/backend`, ejecutar `npm ci --omit=dev` para instalar el SDK de Bedrock de producción.
2. Crear el ZIP desde esa carpeta para que los archivos queden en la raíz: `Compress-Archive -Path handler.mjs,lint.mjs,package.json,package-lock.json,node_modules -DestinationPath function.zip -Force`. Incluir `handler.mjs`, `lint.mjs`, `package.json`, `package-lock.json` y `node_modules/`; no incluir tests ni secretos.
3. Crear Lambda nueva en `us-east-1`, runtime Node.js 20, handler `handler.handler`, timeout 60 s y memoria 512 MB; cargar el ZIP.
4. Configurar variable de entorno `MODEL_ID=amazon.nova-2-lite-v1:0`.
5. Asignar un rol nuevo con trust para Lambda y permisos mínimos: `bedrock:InvokeModel` solo sobre el recurso del modelo/inference profile usado; `s3:PutObject` y `s3:GetObject` solo en el bucket/objetos del proyecto. Mantener S3 privado. No guardar ARN reales en este repo.
6. Cuando esté lista la Lambda, crear Function URL con auth NONE y CORS limitado al dominio Amplify; guardar la URL pública en State.

## URLs y recursos (sin secretos)
- Repo: URL no disponible.
- Amplify: por crear.
- Lambda Function URL: por crear.

## Log de relevo
- 2026-12-14 18:26 BOT | Codex | Implementó slice 4, modo UI/API y tres ejemplos; build verde | Implementar slice 5; publicar los slices cuando haya remoto y sesión AWS.
