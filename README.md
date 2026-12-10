# Examen final QA II — automatización Android

Base preparada con JavaScript, WebdriverIO 9, Appium 3, UiAutomator2, Page Objects, Cucumber, Mocha, Allure y Jenkins. `package-lock.json` fija la instalación reproducible con `npm ci`.

La configuración principal usa **Cucumber**, como en la última parte del avance del docente. Mocha tiene otro archivo de configuración. Todo el proyecto usa **módulos ES**: `import` y `export default`, con `"type": "module"` en `package.json`. Los imports locales incluyen `.js`, como en los ejemplos del docente.

## Ejecutar ahora, con los comandos de clase

Las dependencias ya están instaladas. El `.env` local apunta a **Reloj**, instalada en tu emulador `emulator-5554`, Android **17 / API 37**. Cumple el mínimo Android 15 del docente. Abre el AVD desde Android Studio si está cerrado y ejecuta en esta carpeta:

```powershell
adb start-server
adb devices -l
npm run doctor
npx wdio run wdio.conf.js --cucumberOpts.tagExpression="@smoke"
npx allure serve allure-results
```

El comando es **`adb start-server`**, no `adb serve`. El dispositivo debe aparecer como `device`, no `offline`. `allure serve` mantiene abierta la terminal; se detiene con Ctrl+C.

`tagExpression` funciona con la versión fijada, aunque Cucumber avisa que está deprecado. Alternativa actual: `--cucumberOpts.tags="@smoke"`. Se conserva el comando del docente para la exposición.

Si PowerShell bloquea `npm.ps1` o `npx.ps1`, usa **`npm.cmd` / `npx.cmd`** en estos mismos comandos, sin cambiar políticas de Windows.

Para reinstalar en otra carpeta/equipo: `npm ci`. No vuelvas a ejecutar `npm init -y` ni `npx wdio config`: la estructura ya está configurada. Appium y UiAutomator2 son dependencias locales; no necesitas otra instalación global.

```powershell
npx appium -v
npx appium driver list --installed
npx appium driver doctor uiautomator2
```

## Al recibir la aplicación del examen

1. Guarda la APK en `apps/examen.apk`.
2. Cambia `.env` así; `APP_PATH` tiene prioridad sobre paquete/actividad:

```dotenv
APP_PATH=apps/examen.apk
APP_PACKAGE=
APP_ACTIVITY=
ANDROID_UDID=emulator-5554
ANDROID_VERSION=
APPIUM_EXTERNAL=false
APPIUM_PORT=4723
```

3. Ejecuta `npm run doctor` y el smoke para comprobar instalación y sesión.
4. Inspecciona la app y escribe los casos solicitados. El smoke incluido comprueba sesión y jerarquía; no sustituye las validaciones funcionales del examen.

Si la app ya está instalada, deja `APP_PATH=` y completa `APP_PACKAGE` y `APP_ACTIVITY`. Abre manualmente la app y obtén el foco y la versión real:

```powershell
adb -s emulator-5554 shell dumpsys window | Select-String 'mCurrentFocus|mFocusedApp'
adb -s emulator-5554 shell getprop ro.build.version.release
```

En Windows, `Select-String` reemplaza a `grep`. Si el foco es `paquete/actividad`, copia ambas partes a las variables. No reutilices el paquete de Reloj para otra app.

Deja `ANDROID_VERSION` vacío para detectar la versión real; no necesitas conservar `17.0`. Cambia `ANDROID_UDID` según `adb devices` si usas otro dispositivo. `.env` está excluido de Git; `.env.example` contiene todos los campos. Las variables del sistema/Jenkins tienen prioridad sobre `.env`.

## Appium Inspector

Primera terminal, servidor manual:

```powershell
adb start-server
npm run appium
# Equivalente: npx appium --address 127.0.0.1 --port 4723
```

Segunda terminal:

```powershell
npm run inspector:capabilities
```

El script imprime las capabilities de `.env` y las guarda en `artifacts/inspector-capabilities.json`, con ruta absoluta de APK si corresponde. En Inspector usa **host `127.0.0.1`, puerto `4723`, path `/`** y pega ese JSON. Para Reloj:

```json
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "emulator-5554",
  "appium:udid": "emulator-5554",
  "appium:appPackage": "com.google.android.deskclock",
  "appium:appActivity": "com.android.deskclock.DeskClock",
  "appium:autoGrantPermissions": true,
  "appium:newCommandTimeout": 300
}
```

Cierra la sesión de Inspector antes de probar con WebdriverIO sobre el mismo emulador. Después elige:

- Si mantienes el servidor manual abierto: `APPIUM_EXTERNAL=true` en `.env`.
- Si quieres el servidor automático: detén el manual con Ctrl+C y usa `APPIUM_EXTERNAL=false`. WebdriverIO inicia y detiene Appium.

Evita dos servidores en el puerto 4723.

## Dónde escribir los casos

| Archivo/carpeta | Uso |
| --- | --- |
| `wdio.conf.js` | Cucumber local: features y tags. |
| `wdio.mocha.conf.js` | Mocha local: specs JavaScript. |
| `wdio.bstack.conf.js` | Cucumber en BrowserStack; sin Appium local. |
| `wdio.local.conf.js` | Capabilities locales y servidor. |
| `wdio.shared.conf.js` | Reporters, hooks, timeouts y carga de pasos. |
| `pageObjects/` | Selectores y acciones por pantalla. |
| `features/` | Escenarios Gherkin. |
| `features/step_definitions/` | Pasos Given/When/Then. |
| `test/specs/` | Casos Mocha con describe/it. |
| `templates/` | Ejemplos para copiar y adaptar; no se ejecutan. |

Flujo: **feature → steps → Page Object → validación en Then**. Si te piden Mocha: **spec → Page Object → expect**. Copia las plantillas y quita `.example` cuando adaptes los selectores. Cada caso debe preparar sus datos sin depender del orden de otros escenarios. Para cambiar datos desde un `.feature`, usa Cucumber; los specs Mocha no leen Gherkin.

```javascript
import { $, expect } from '@wdio/globals';
const boton = $('id=paquete:id/boton');
const accesible = $('~Descripción del elemento');
const texto = $('android=new UiSelector().text("Aceptar")');
await boton.waitForDisplayed({ timeout: 10000 });
await boton.click();
await expect(texto).toBeDisplayed();
```

Prefiere `resource-id` o accessibility ID (`~`). Los XPath por posición, como `[3]`, dependen del orden de la lista. Usa esperas por condición en lugar de pausas fijas. Para ausencia, `await expect(elemento).not.toExist()` evita tratar cualquier error como éxito.

### Cucumber

```powershell
npx wdio run wdio.conf.js
npx wdio run wdio.conf.js --spec ./features/inicio.feature
npx wdio run wdio.conf.js --cucumberOpts.tagExpression="@smoke"
# Cuando escribas escenarios con esos tags:
# npx wdio run wdio.conf.js --cucumberOpts.tagExpression="@addAlarm"
```

### Mocha

```powershell
npx wdio run wdio.mocha.conf.js --spec ./test/specs/inicio.js
```

Un `.js` con `describe`/`it` usa `wdio.mocha.conf.js`; un `.feature` usa `wdio.conf.js`. `--spec` no cambia el framework por sí solo.

## Allure y resultados Jenkins

```powershell
npm run clean:allure
npx wdio run wdio.conf.js --cucumberOpts.tagExpression="@smoke"
npx allure serve allure-results
```

Para conservar HTML:

```powershell
npm run allure:generate
npm run allure:open
```

Resultados crudos: `allure-results/`; HTML: `allure-report/`; XML Jenkins: `reports/junit/`; servidor Appium: `logs/`. Java es necesario para generar/abrir Allure.

Se adjunta una captura **antes y después de cada paso Gherkin**, tanto si pasa como si falla. También se captura después de clics, `setValue`, `addValue`, limpieza de campos, retroceso, gestos y comandos móviles. Así, un paso que ingresa varios datos deja evidencia de los estados intermedios. Las capturas tienen nombre y número de orden dentro del paso en Allure; no debes agregarlas manualmente a cada step. En Mocha se captura al inicio/fin del caso y después de las mismas acciones.

El hook evita capturas recursivas. Para una acción especial no incluida puedes usar `import { capturarPantalla } from '../../support/evidence.js'` y `await capturarPantalla('Descripción de la pantalla')`.

## Cambiar datos editando solo el feature

Las plantillas usan `Scenario Outline` y `Examples`: los datos entran a los steps como `{string}` y se pasan al Page Object. No fijes horas, usuarios, montos ni resultados esperados en el JavaScript de los pasos.

Ejemplo real opcional para la app de Reloj instalada: [`examples/alarma.feature`](examples/alarma.feature).

```gherkin
Scenario Outline: Ingresar y comprobar <hora>:<minuto> <periodo> sin guardar la alarma
  Given Estoy en la pestaña de alarmas
  When Abro el formulario de una nueva alarma
  And Ingreso "<hora>" horas y "<minuto>" minutos del período "<periodo>"
  Then El formulario muestra "<hora>":"<minuto>" del período "<periodo>"
  When Cancelo la creación de la alarma
  Then El formulario de alarma está cerrado

  Examples:
    | hora | minuto | periodo |
    | 07   | 00     | AM      |
```

Cambiar `07` por `06` modifica tanto la entrada como la validación sin tocar Page Object ni steps. El archivo incluye dos filas de demostración (06 y 07); puedes conservar una o agregar otros casos. Se cancela al finalizar para no dejar alarmas activadas. El ejemplo está fuera de `features/` para que no se ejecute por accidente con la APK del examen.

```powershell
npx wdio run wdio.conf.js --spec ./examples/alarma.feature --cucumberOpts.tagExpression="@cancelAlarm"
```

Requiere el `.env` apuntando a Reloj. Está adaptado a la versión instalada y al selector accesible `Add alarm`; otra versión o idioma puede necesitar nuevos selectores. Las plantillas genéricas en `templates/` siguen el mismo patrón de datos y resultado esperado en `Examples`.

`clean:allure` limpia resultados, HTML y JUnit anteriores. Limpia antes de una corrida nueva. Si ejecutas Cucumber y después Mocha sin limpiar, Allure acumula ambos, pero el XML del mismo worker puede reemplazarse; Jenkins ejecuta una suite por build.

## BrowserStack y Jenkins

Pipeline: [`Jenkinsfile`](Jenkinsfile). Guía de configuración, ejecución sin Git y credenciales: [`docs/JENKINS.md`](docs/JENKINS.md).

BrowserStack requiere App Automate, usuario, access key, APK subida y dispositivo disponible. Agrega los campos de `.env.example` a tu `.env`:

```dotenv
BROWSERSTACK_USER=
BROWSERSTACK_KEY=
BROWSERSTACK_APP_ID=
BROWSERSTACK_DEVICE=
BROWSERSTACK_OS_VERSION=
BROWSERSTACK_LOCAL=false
```

Sube la APK desde el dashboard o con el script preparado:

```powershell
npm run browserstack:upload -- ./apps/examen.apk
```

Copia el `BROWSERSTACK_APP_ID=bs://...` devuelto y selecciona modelo/versión del catálogo de tu cuenta. Después:

```powershell
npm run test:bstack -- --cucumberOpts.tagExpression="@smoke"
```

El servicio BrowserStack se usa solo en la configuración remota. `BROWSERSTACK_LOCAL=true` habilita túnel para un backend privado; no hace falta para servicios públicos. También se generan Allure y JUnit.

## Problemas habituales

| Síntoma | Acción |
| --- | --- |
| `APK no encontrada` | Corrige `APP_PATH`, guarda el archivo o configura paquete/actividad. |
| Dispositivo ausente/offline | Abre el AVD, espera el arranque y revisa `adb devices -l`. |
| Puerto 4723 ocupado | Cierra el servidor manual o usa `APPIUM_EXTERNAL=true`. |
| SDK/JDK no encontrados | Define `ANDROID_HOME` y `JAVA_HOME` para el usuario que ejecuta y reinicia terminal/agente. |
| Step no definido | Revisa texto exacto y carpeta de steps. La carga ya contempla espacios en esta ruta Windows. |
| Elemento no encontrado | Inspecciona app, versión, idioma y estado previo; espera visibilidad. |
| Jenkins no ve el emulador | Su agente puede usar otro usuario. Usa tu sesión o BrowserStack. |

## Alcance

El aviso del examen es automatización mobile; esta base se centra en ese stack. Ramp-Up/Steady State, Ramp-Up/Ramp-Down, Constant Load y Spike Load son perfiles de carga. k6/Gatling pueden probar APIs/backends, pero no reemplazan Appium para operar la interfaz Android. No se ejecutaron cargas contra servicios externos.

## Referencias oficiales

- [Requisitos UiAutomator2](https://appium.github.io/appium-uiautomator2-driver/latest/getting-started/)
- [Servicio Appium de WebdriverIO](https://webdriver.io/docs/appium-service)
- [Allure reporter](https://webdriver.io/docs/allure-reporter)
- [JUnit reporter](https://webdriver.io/docs/junit-reporter)
- [Subir APK a BrowserStack](https://www.browserstack.com/docs/app-automate/appium/upload-app-from-filesystem)
- [Sintaxis Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/syntax/)
- [Paso Allure de Jenkins](https://www.jenkins.io/doc/pipeline/steps/allure-jenkins-plugin/)
