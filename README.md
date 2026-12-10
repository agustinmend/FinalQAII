# Examen QA II — Appium + WebdriverIO + Cucumber

Proyecto en blanco con dependencias instaladas, imports ES, Appium/UiAutomator2, capturas de pantallas relevantes, Allure y pipeline Jenkins.

```text
features/
  step_definitions/
pageObjects/
wdio.conf.js
wdio.bstack.conf.js
Jenkinsfile
package.json
package-lock.json
.env.example
.gitignore
README.md
```

No incluye escenarios ni selectores de otra aplicación. `node_modules/` contiene dependencias; los resultados Allure/JUnit se crean al ejecutar y están excluidos de Git.

## Cuando recibas la app

1. Coloca la APK donde prefieras y configura `APP_PATH` en `.env`. Alternativa para app instalada: `APP_PACKAGE` y `APP_ACTIVITY`, con `APP_PATH` vacío.
2. Escribe los `.feature` en `features/`, pasos en `features/step_definitions/` y Page Objects en `pageObjects/`.
3. Usa `import` y `export default`; los imports locales terminan en `.js`.
4. Los datos variables y resultados esperados van en el `.feature`, con parámetros `{string}` en los steps. `Scenario Outline` y `Examples` permiten cambiar una hora, usuario o monto sin modificar JavaScript. Incluye los parámetros en el título del Scenario Outline para distinguir las filas en Allure.

```powershell
adb start-server
adb devices -l
npx wdio run wdio.conf.js
npx wdio run wdio.conf.js --cucumberOpts.tagExpression="@nombreDelTag"
```

Estos comandos ejecutan escenarios: primero debes configurar la app y escribirlos. `tagExpression` conserva la sintaxis de clase; la versión instalada admite también `--cucumberOpts.tags`.

`APPIUM_EXTERNAL=false`: WebdriverIO inicia Appium. Para Inspector ejecuta `npm run appium`, usa host `127.0.0.1`, puerto `4723`, path `/` y capabilities de la app real. Cierra la sesión de Inspector antes de ejecutar pruebas. Si mantienes ese servidor abierto, usa `APPIUM_EXTERNAL=true`.

En Windows, para encontrar paquete/actividad de la app abierta:

```powershell
adb shell dumpsys window | Select-String 'mCurrentFocus|mFocusedApp'
```

## Capturas y Allure

**Criterio acordado para el examen:** tomar una captura cuando cambia la pantalla y cuando se completa un formulario, mostrando los datos ingresados. No tomar capturas por cada clic, tecla o validación repetida sobre la misma pantalla.

En esos puntos del flujo, dentro del Page Object o del step, usa `await browser.takeScreenshot()` (importa `browser` desde `@wdio/globals`). Allure la adjunta automáticamente al reporte. `wdio.conf.js` conserva una captura automática cuando falla un paso.

```powershell
npm run clean:allure
npx wdio run wdio.conf.js --cucumberOpts.tagExpression="@nombreDelTag"
npx allure serve allure-results
```

`npm run allure:generate` guarda HTML en `allure-report/`. `junit-results/` contiene XML para Jenkins. Esas carpetas son salidas de ejecución, no carpetas de código. En PowerShell puedes usar `npm.cmd` y `npx.cmd` si se bloquean los scripts `.ps1`.

## BrowserStack: qué puedes preparar antes de tener la APK

Puedes iniciar sesión y guardar las credenciales en Jenkins ahora. Para ejecutar automatización mobile necesitas una APK subida a **App Automate**, su `bs://` y un modelo/versión disponibles.

1. Entra a [BrowserStack](https://www.browserstack.com/users/sign_in) con tu cuenta y abre **App Automate**.
2. Ubica **Username** y **Access Key** de tu cuenta. La access key no es tu contraseña de inicio de sesión.
3. En Jenkins guarda una credencial **Username with password**: usuario BrowserStack y access key. ID: `browserstack-credentials`.
4. Cuando tengas la APK, usa **Upload App** en App Automate y copia el identificador `bs://...`.
5. Elige un modelo y versión del catálogo (Android 15 o superior para el examen).
6. Para ejecutar desde terminal, completa los campos `BROWSERSTACK_*` de `.env` y usa:

```powershell
npx wdio run wdio.bstack.conf.js --cucumberOpts.tagExpression="@nombreDelTag"
```

No necesitas Appium ni emulador local para la ejecución en BrowserStack. La configuración remota hereda los escenarios y las capturas de `wdio.conf.js`. No subas `.env` ni claves a GitHub.

## Jenkins desde GitHub

1. Inicia sesión en [Jenkins local](http://localhost:8080/).
2. **New Item → Pipeline**. Nombre sugerido: `QAII-Mobile`.
3. **Pipeline script from SCM → Git**.
4. Repository URL: `https://github.com/agustinmend/FinalQAII.git`; rama `*/main`; Script Path `Jenkinsfile`. Si el repositorio es privado, selecciona su credencial GitHub.
5. Guarda y ejecuta. El valor inicial `EJECUTAR_PRUEBAS=false` comprueba checkout, Node, Java, instalación con `npm ci` y carga de configuraciones. No intenta una prueba sin APK ni escenarios.
6. Cuando estén la app y los escenarios: **Build with Parameters**, activa `EJECUTAR_PRUEBAS`, elige `TARGET=browserstack` y completa `BROWSERSTACK_APP_ID`, `BROWSERSTACK_DEVICE`, `BROWSERSTACK_OS_VERSION` y el tag.

Plugins: Pipeline, Git, Credentials Binding y JUnit. El agente necesita Node 22.12+ o 24+, npm y Java en PATH. Para el modo local necesita también SDK Android y acceso al emulador.

La pipeline publica siempre el enlace **Allure Report** cuando se ejecutan pruebas, incluso si fallan. Requiere **Allure Jenkins Plugin** y una herramienta **Allure Commandline 2** con nombre exacto `Allure2` en Manage Jenkins → Tools. No depende de un parámetro opcional.

En este equipo puedes desmarcar la instalación automática y usar como Home la distribución ya instalada por npm: `C:\ProgramData\Jenkins\.jenkins\workspace\FinalQAII\node_modules\allure-commandline\dist`. Esa carpeta contiene `bin/allure.bat` y se repone con `npm ci` antes de generar el reporte. Tras el build, abre **Allure Report → Suites → escenario → paso → captura** dentro de Jenkins.

Después de cambiar un feature, haz commit/push y ejecuta otro build para que Jenkins descargue el cambio. No hay webhook configurado.

Referencias: [subida de APK a App Automate](https://www.browserstack.com/docs/app-automate/appium/upload-app-from-filesystem), [Pipeline desde SCM](https://www.jenkins.io/doc/book/pipeline/getting-started/).
