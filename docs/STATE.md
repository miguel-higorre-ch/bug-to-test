# STATE: Bug-to-Test
Última actualización: 2026-12-14 18:19 BOT por Codex

## Resumen
Backend Node.js 20 implementado: Lambda con Bedrock Converse, validación, parseo con un reintento y Quality Gate.
17 pruebas Vitest pasan desde la raíz y `/backend`; AWS aún no se ha desplegado.

## Hito actual
Backend; siguiente hito: desplegar Lambda y completar el slice hello end-to-end.

## Hecho
- Bootstrap de continuidad registrado en `01cb5dc`.
- Contexto AWS registrado en `66c996b`.
- Creados `00-fuente-de-verdad.md`, `01-requirements.md`, `02-design.md`, `03-methodology.md`, `04-demo-script.md` y `05-tasks.md`.
- Frontend scaffold con Tailwind v4, `.env.example`, Vitest, Playwright config, scripts y README base.
- Build verificado: `npm run build` pasó el 2026-12-14 a las 18:06 BOT.
- Implementados `backend/handler.mjs` y `backend/lint.mjs`, con 17 casos Vitest en `backend/lint.test.mjs` y `backend/handler.test.mjs`.
- `npm test` pasó desde `/backend` el 2026-12-14 a las 18:18 BOT y desde la raíz a las 18:19 BOT.

## En progreso
- Implementación del slice 1; aún no hay recursos AWS ni URL pública.

## SIGUIENTE PASO EXACTO
Crear un rol IAM y Lambda nuevos, empaquetar backend con dependencias, y desplegar el slice 1 hello end-to-end (UI → Lambda → Bedrock) en URL pública.

## Bloqueos / preguntas
- Lambda, Amplify y rol IAM propios del proyecto están pendientes; no reutilizar código de proyectos anteriores.
- No hay URL pública de demo; no se ha verificado el límite p95 de latencia objetivo.
- RF-06: el contrato no define cómo entregar la URL prefirmada al cliente; resolverlo antes de implementar descarga.
- Despliegue AWS no ejecutado: recursos aún no existen y esta sesión no dispone de credenciales AWS.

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
- 2026-12-14 18:19 BOT | Codex | Implementó handler Bedrock, validación, parser con retry y Quality Gate; 17 pruebas Vitest pasan. Documentó despliegue manual | Crear rol/Lambda y desplegar el slice end-to-end.
