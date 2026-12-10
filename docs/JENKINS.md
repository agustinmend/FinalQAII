# Jenkins + Appium + BrowserStack + reportes

Jenkins responde en `http://localhost:8080` y requiere iniciar sesión. La pipeline preparada **todavía no se ejecutó ni validó en Jenkins**. BrowserStack también queda pendiente: faltan credenciales, APK y dispositivo elegido.

## Preparar el agente

Necesita Node **22.12+ o 24+**, npm y Java en PATH. La pipeline instala dependencias con `npm ci`. Jenkins como servicio puede tener PATH/usuario distintos a tu terminal: reinicia el agente tras configurar variables.

Para modo **local**, necesita además `JAVA_HOME`, `ANDROID_HOME`, SDK y acceso al emulador arrancado. SDK de esta computadora: `C:\Users\asusr\AppData\Local\Android\Sdk`. Para **BrowserStack** no necesita SDK/emulador.

Plugins requeridos: **Pipeline** (Declarative incluido), **Credentials Binding**, **JUnit** y **Timestamper**. Para SCM: **Git**. Opcional: **Allure Jenkins Plugin**. El plugin BrowserStack de Jenkins no es obligatorio: WebdriverIO se conecta con `@wdio/browserstack-service`.

## Job con esta carpeta, sin Git

1. Inicia sesión → **New Item → Pipeline**. Nombre sugerido: `QAII-Mobile`.
2. En Pipeline selecciona **Pipeline script** y pega el `Jenkinsfile`.
3. Cambia en el script pegado el `defaultValue` del parámetro `PROJECT_DIR` para que la primera ejecución encuentre la carpeta:

```groovy
string(name: 'PROJECT_DIR', defaultValue: 'D:/Agustin/Universidad/6to semestre/QA II/Examen Final QAII/Mendozza-examen-qa2', description: 'Carpeta del proyecto en este agente')
```

4. Guarda → **Build Now**. Predeterminados: `TARGET=local`, tag `@smoke`, Reloj. Arranca el emulador antes.
5. Después de la primera ejecución aparecen los parámetros declarados; usa **Build with Parameters** para cambiar la app o usar BrowserStack.

Si pegaste sin cambiar el valor inicial, la primera ejecución intentará `checkout scm` y fallará porque el job no tiene SCM. Una vez aparezcan los parámetros, vuelve a ejecutar proporcionando `PROJECT_DIR`.

Esta opción ejecuta `npm ci` y limpia reportes dentro de la carpeta elegida. Evita pruebas manuales simultáneas en esa carpeta/emulador. Si tienes varios agentes, restringe el job al equipo que contiene la ruta.

## Job desde repositorio

1. Repositorio configurado: [agustinmend/FinalQAII](https://github.com/agustinmend/FinalQAII). Sube fuentes, `package.json`, `package-lock.json` y `Jenkinsfile`.
2. No subas `.env`, claves, `node_modules`, APK ni reportes generados.
3. New Item → Pipeline → **Pipeline script from SCM → Git**.
4. URL: `https://github.com/agustinmend/FinalQAII.git`; credenciales GitHub si el repo es privado; Branch Specifier: `*/main`; Script Path: `Jenkinsfile`.
5. Deja `PROJECT_DIR` vacío: se usará `checkout scm` en el workspace del job.

Este es el modo recomendado para tu repositorio. Después de cambiar datos de un `.feature`, ejecuta `git add`, `git commit` y `git push`; el siguiente build con **Build with Parameters** descargará el nuevo commit. El Jenkinsfile no configura un webhook ni un disparador periódico: subir a GitHub no inicia un build automáticamente.

Las capturas antes/después de cada paso y después de las acciones se publican dentro de Allure también en Jenkins/BrowserStack. El repositorio conserva los `.feature`, no los resultados de corridas anteriores.

Para APK local excluida de Git, coloca el archivo en el agente y proporciona ruta absoluta en `APP_PATH`. En BrowserStack basta el `bs://`; no necesita APK local en Jenkins.

## Credenciales y BrowserStack

1. En App Automate obtén **Username** y **Access Key** (no tu contraseña de inicio de sesión).
2. Jenkins → **Manage Jenkins → Credentials → System → Global credentials → Add Credentials**.
3. Tipo **Username with password**. Username = usuario BrowserStack; Password = access key; ID = **`browserstack-credentials`**.
4. Sube la APK en App Automate o desde tu terminal, con usuario/key en `.env`:

```powershell
npm run browserstack:upload -- ./apps/examen.apk
```

5. Copia el `bs://...` devuelto. Elige modelo y versión del catálogo App Automate de tu cuenta.
6. **Build with Parameters**:

| Parámetro | Valor |
| --- | --- |
| `TARGET` | `browserstack` |
| `PROJECT_DIR` | Ruta local si pegaste el script; vacío para SCM. |
| `TAGS` | `@smoke` inicialmente; luego tags del examen. |
| `BROWSERSTACK_CREDENTIALS_ID` | `browserstack-credentials` |
| `BROWSERSTACK_APP_ID` | `bs://...` de tu APK. |
| `BROWSERSTACK_DEVICE` | Modelo exacto disponible. |
| `BROWSERSTACK_OS_VERSION` | Versión disponible del modelo, Android 15+. |

La pipeline usa `withCredentials`; no escribe claves en el Jenkinsfile. Las pruebas remotas no arrancan Appium local ni necesitan ADB. Cada build tiene nombre distinto en BrowserStack. La APK se sube antes de la pipeline: si cambia, súbela otra vez y actualiza el ID.

## Reportes por build

Flujo: **código → dependencias → limpieza → pruebas → reportes**. `post { always { ... } }` intenta conservar evidencia incluso si falla una prueba. Los fallos de configuración/sesión mantienen el build fallido aunque no se produzcan casos JUnit.

Sin plugin Allure:

- **Test Result** muestra los casos JUnit.
- **Build Artifacts** conserva logs, resultados crudos y HTML `allure-report/`. Descarga el directorio completo, por ejemplo como ZIP desde los artefactos. Puedes abrirlo con `npx allure open RUTA/al/allure-report`.

Para el botón **Allure Report** en Jenkins:

1. Instala **Allure Jenkins Plugin** desde Manage Jenkins → Plugins.
2. **Manage Jenkins → Tools → Allure Commandline**: añade una instalación Allure 2, automática o con ruta válida.
3. Activa el parámetro **`PUBLISH_ALLURE=true`**.

El HTML se genera y archiva aunque ese parámetro sea false. No necesitas HTML Publisher ni el plugin NodeJS si Node/Java ya están en PATH.

## Demostración al docente

1. Muestra feature, steps y Page Object con un caso funcional de la APK.
2. Muestra capabilities en Inspector y `adb devices` para el modo local.
3. Ejecuta el mismo tag desde terminal y luego desde Jenkins con `TARGET=browserstack`.
4. Muestra sesión remota App Automate, build, JUnit y Allure con capturas.

Completa una corrida real en BrowserStack antes de exponer: la configuración no valida por sí sola cuenta, plan, dispositivo o APK.
