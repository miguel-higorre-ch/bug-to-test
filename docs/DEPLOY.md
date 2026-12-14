# Guía de despliegue manual — Bug-to-Test

**Región:** `us-east-1` · **Repo:** `miguel-higorre-ch/bug-to-test` · **Rama:** `main`  
**MODEL_ID probado por Miguel:** `amazon.nova-2-lite-v1:0`  
**Estado al 2026-12-14:** el repo está en GitHub; aún no se han creado Lambda, rol IAM ni app Amplify. Esta guía deja cada comprobación para que Miguel la ejecute en su cuenta. No pegar claves, IDs de cuenta o ARN reales en el repo, capturas o video.

## 0. Preparar la cuenta y la región

- [ ] Iniciar sesión en la cuenta AWS correcta y seleccionar `us-east-1` en la consola.
- [ ] Confirmar la sesión CLI, si se usarán comandos: `aws sts get-caller-identity`. Verificar que termina correctamente; no copiar ni publicar su salida, que identifica la cuenta y principal.
- [ ] Confirmar un método de pago válido y revisar saldo/vencimiento de créditos en **AWS Settings → Billing**.
- [ ] No crear una AWS Organization para este proyecto.

## 1. Amazon Bedrock — Nova 2 Lite

Miguel confirmó que ya invocó Nova 2 Lite en `us-east-1`. Repetir la comprobación con la identidad que usará para el proyecto:

- [ ] Abrir Amazon Bedrock en `us-east-1` → **Model catalog** → buscar **Amazon Nova 2 Lite** → **Open in playground**.
- [ ] Enviar un prompt de prueba: `Responde solo: BEDROK_OK`. Comprobar que el playground devuelve respuesta.
- [ ] Desde PowerShell con AWS CLI y credenciales configuradas, ejecutar la prueba mínima de Converse:

```powershell
aws bedrock-runtime converse --region us-east-1 --model-id amazon.nova-2-lite-v1:0 --messages '[{"role":"user","content":[{"text":"Responde solo: BEDROK_OK"}]}]' --query "output.message.content[0].text" --output text
```

La salida esperada contiene `BEDROK_OK`. Para el proyecto, mantener `MODEL_ID=amazon.nova-2-lite-v1:0`, que Miguel confirmó. AWS también publica el inference profile regional de EE. UU. `us.amazon.nova-2-lite-v1:0`; si Bedrock exige un profile o responde que el ID base no se admite en esa cuenta, probar ese valor, confirmar que el resultado funciona y registrar el valor elegido aquí y en Lambda. El profile `us.` puede enrutar dentro de regiones de EE. UU.; usarlo solo si esa ruta de inferencia está permitida para el proyecto. [Modelo e IDs de Nova 2 Lite](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-nova-2-lite.html), [Converse API para Nova](https://docs.aws.amazon.com/nova/latest/nova2-userguide/using-converse-api.html).

### Si la llamada devuelve acceso denegado o cuota 0

- [ ] Confirmar región `us-east-1`, ID del modelo/profile, permisos `bedrock:InvokeModel`, acceso del principal y el estado de cuenta/cuotas.
- [ ] Si el **Free plan** bloquea el servicio o las funciones necesarias, abrir **AWS Settings → Billing → Upgrade**, revisar las condiciones y pasar a **Paid plan**. Los créditos Free Tier restantes se aplican automáticamente a facturas futuras hasta su vencimiento; el consumo que supere los créditos elegibles se cobra con tarifas pay-as-you-go. No crear una Organization. [Planes y créditos AWS](https://aws.amazon.com/free/free-tier-faqs/).
- [ ] Repetir la prueba de Converse. Si la cuota sigue en 0 o persiste el `AccessDeniedException`, revisar Service Quotas/políticas de la cuenta y escalar con AWS Support; cambiar de plan no garantiza por sí solo un aumento de cuota.

## 2. IAM y AWS Lambda

### Crear el rol mínimo

- [ ] IAM → **Roles → Create role** → servicio de confianza **Lambda**. Crear un rol nuevo para `bug-to-test-api`; no reutilizar roles de otro proyecto.
- [ ] Adjuntar `AWSLambdaBasicExecutionRole` para que Lambda escriba logs de ejecución en CloudWatch.
- [ ] Añadir una política limitada a `bedrock:InvokeModel` sobre el modelo/profilе elegido. Para el ID base, usar como recurso el ARN de foundation model de `us-east-1` correspondiente a `amazon.nova-2-lite-v1:0`; no usar `Resource: "*"`. Si se usa un inference profile, autorizar el profile y los recursos de modelo requeridos por su configuración siguiendo [permisos de inferencia cross-Region](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-prereq.html). No añadir permisos S3: el ZIP del MVP se crea localmente en el navegador.
- [ ] Guardar el nombre del rol en tus notas locales; no pegar su ARN en el repo.

### Crear y configurar la función

- [ ] En el repo, abrir `/backend` e instalar únicamente dependencias de producción:

```powershell
Set-Location backend
npm ci --omit=dev
```

- [ ] Crear un ZIP con los archivos en la raíz del archivo:

```powershell
Compress-Archive -Path handler.mjs,lint.mjs,package.json,package-lock.json,node_modules -DestinationPath function.zip -Force
```

- [ ] El runtime Node.js 20 ya está deprecated; Lambda bloquea crear/actualizarlo desde la consola. Para respetar la decisión fijada del proyecto, crear la función con AWS CLI antes del bloqueo global:

```powershell
aws lambda create-function --region us-east-1 --function-name bug-to-test-api --runtime nodejs20.x --handler handler.handler --role "<ROLE_ARN>" --timeout 60 --memory-size 512 --zip-file fileb://function.zip --environment "Variables={MODEL_ID=amazon.nova-2-lite-v1:0}"
```

Reemplazar `<ROLE_ARN>` solo en la consola local; si Bedrock requirió el inference profile, cambiar el valor de `MODEL_ID`. No guardar el ARN real en archivos del repo. El comando requiere permisos `lambda:CreateFunction` y `iam:PassRole` para el rol elegido.
- [ ] Verificar en Lambda que `Runtime=nodejs20.x`, `Handler=handler.handler`, `Timeout=60`, `Memory=512 MB` y `MODEL_ID` tenga el ID que pasó la prueba de Bedrock.
- [ ] En **Test**, usar evento Function URL con `body` JSON y comprobar una respuesta 200; crear también caso inválido para confirmar 400.

**Aviso de runtime:** AWS marca Node.js 20 deprecated desde el 2026-04-30. Según la política vigente al escribir esta guía, Lambda programa bloquear la creación de funciones Node.js 20 el 2027-07-29 y las actualizaciones el 2027-08-31. Sigue siendo la decisión fijada por el proyecto para este despliegue; priorizar la migración a un runtime soportado antes de esos bloqueos. Comprobar el estado vigente en [política de deprecación de runtimes Lambda](https://docs.aws.amazon.com/lambda/latest/dg/runtime-support-policy.html).

### Crear Function URL y CORS

- [ ] Tras obtener el dominio de Amplify, Lambda → **Configuration → Function URL → Create function URL**.
- [ ] Seleccionar **Auth type: NONE** (endpoint público según el alcance del MVP).
- [ ] Configurar CORS con el origen exacto de producción de Amplify, método `POST`, header `Content-Type` y credenciales desactivadas. No permitir `*` una vez conocido el dominio.
- [ ] Guardar la Function URL en notas locales. Lambda administra las cabeceras CORS cuando se configuran en Function URL; el handler no debe añadirlas manualmente. [Lambda Function URLs y CORS](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html).

Si se crea la Function URL con consola y Auth NONE, Lambda añade la política de acceso público. Si se usa CLI, añadir ambas declaraciones exigidas para Function URL pública nueva (desde octubre de 2025); restringirlas a invocación por Function URL:

```powershell
aws lambda add-permission --region us-east-1 --function-name bug-to-test-api --statement-id FunctionUrlPublicInvoke --action lambda:InvokeFunctionUrl --principal "*" --function-url-auth-type NONE
aws lambda add-permission --region us-east-1 --function-name bug-to-test-api --statement-id FunctionUrlInvokeFunction --action lambda:InvokeFunction --principal "*" --invoked-via-function-url
```

Comprobar en **Configuration → Permissions → Resource-based policy** que la política solo permite invocación pública de esta Function URL. No agregar permisos públicos de `lambda:InvokeFunction` sin `--invoked-via-function-url`. [Autorización de Lambda Function URL](https://docs.aws.amazon.com/lambda/latest/dg/urls-auth.html).

**Límite de entrada:** el máximo de 4000 caracteres es una validación del frontend y del handler (`backend/handler.mjs`), no una opción configurable de Function URL. Verificarlo con el caso de 4001 caracteres.

## 3. AWS Amplify Hosting

- [ ] AWS Amplify → **New app → Host web app → GitHub → Continue**; autorizar e instalar la GitHub App de Amplify con acceso solo al repo `miguel-higorre-ch/bug-to-test`.
- [ ] Seleccionar repo `miguel-higorre-ch/bug-to-test` y rama `main`.
- [ ] En build settings configurar raíz `./`, instalación `npm ci`, build `npm run build`, artefactos `dist` y archivos `**/*`. Especificación equivalente:

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

- [ ] En Amplify → **App settings → Environment variables**, rama `main`, añadir `VITE_API_URL` con la Function URL (solo origen, sin `/generate` ni slash final). La UI añade `/generate` al llamar.
- [ ] Guardar y desplegar `main`. Si se modifica una variable, iniciar un nuevo build; Vite incorpora `VITE_*` durante el build y ese valor será visible en el JavaScript público. `VITE_API_URL` es configuración pública, nunca pongas secretos con prefijo `VITE_`. [Conectar GitHub](https://docs.aws.amazon.com/amplify/hosting/userguide/setting-up-GitHub-access.html), [build settings](https://docs.aws.amazon.com/amplify/latest/userguide/build-settings.html), [variables de entorno](https://docs.aws.amazon.com/amplify/latest/userguide/environment-variables.html).
- [ ] Copiar la URL de Amplify y regresar a Lambda para limitar CORS a ese origen exacto. Guardar ambas URLs en `docs/STATE.md` solo cuando ya sean públicas y verificadas.

## 4. S3 — opcional, fuera del MVP actual

El MVP genera el ZIP en el navegador; no crear bucket para esta entrega si falta tiempo. La fuente de verdad ya registra este recorte. Si se decide recuperar S3, primero actualizar `docs/00-fuente-de-verdad.md` y el contrato: ahora `POST /generate` no devuelve URL prefirmada ni existe endpoint para solicitarla. Después:

- [ ] Crear bucket nuevo privado en `us-east-1`, activar **Block all public access** y cifrado por defecto.
- [ ] Añadir al rol Lambda únicamente `s3:PutObject`/`s3:GetObject` sobre el prefijo de objetos del proyecto; no conceder acceso de lectura/listado al bucket si no se necesita.
- [ ] Implementar entrega de URL prefirmada breve, probar acceso/expiración y mantener el ZIP descargable sin hacer público el bucket.

## 5. Seguridad y presupuesto

- [ ] Revisar GitHub y el historial antes del deploy: no hay claves, tokens, datos personales, IDs de cuenta o ARN reales. Los ejemplos y reportes son datos de prueba.
- [ ] Confirmar política IAM limitada: `bedrock:InvokeModel` sobre el modelo/profile elegido y permisos básicos de logs; ningún permiso S3 para el MVP.
- [ ] Confirmar que handler y UI rechazan entradas mayores a 4000; no confiar solo en el contador del navegador.
- [ ] AWS Billing → **Budgets → Create budget → Cost budget**: configurar un límite mensual que Miguel pueda cubrir y alertas al 50%, 80% y 100% de costo real y pronosticado, enviadas al correo verificado.
- [ ] Recordar que las alertas notifican y no detienen recursos automáticamente. Revisar Cost Explorer durante la demo. [Crear un presupuesto](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html).

## 6. Verificación final en incógnito

- [ ] Abrir la URL pública de Amplify en una ventana de incógnito y comprobar que carga sin consola/recursos faltantes.
- [ ] Ejecutar los tres ejemplos precargados: «Shopping cart total» (modo UI), «Unexpected API error» con `GET /users` que devuelve 500 (modo API) y «Mobile save button» (modo UI).
- [ ] Para cada caso, comprobar las secciones del resultado, el script, `missing_info`, la readiness y el Quality Gate, sin errores en consola. Confirmar que el modo API produce un test con fixture `request`.
- [ ] Descargar `bug-to-test.zip`; confirmar que contiene `bug-report.md` y `repro.spec.ts`.
- [ ] Revisar diseño responsive en viewport móvil, límite 4000 caracteres, mensajes 400/500 y ausencia de secretos en la pantalla.
- [ ] Anotar en `docs/STATE.md` URL pública de Amplify, Function URL, ID elegido de modelo y resultado de cada ejemplo. No anotar cuenta, ARN, claves o datos privados.
