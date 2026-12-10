# Validación de la preparación

Comprobado el **9 de diciembre de 2026**, hora de Bolivia, sobre esta computadora.

| Comprobación | Resultado |
| --- | --- |
| Node / npm | 22.15.0 / 10.9.2 |
| Java | Temurin JDK 21.0.7 |
| Appium local | 3.7.0 |
| Instalación reproducible | `npm ci --no-audit --no-fund` completado; smoke repetido después de reinstalar |
| UiAutomator2 local | 8.6.1, detectado como dependencia npm |
| Emulador | emulator-5554, Android 17, API 37, arranque completo |
| App de validación | com.google.android.deskclock / com.android.deskclock.DeskClock |
| `npm run doctor` | 8 comprobaciones aprobadas |
| `npx appium driver doctor uiautomator2` | 0 correcciones obligatorias pendientes |
| Cucumber con imports, comando de clase con tagExpression | Smoke aprobado |
| Feature parametrizado de Reloj | 06:00 AM y 07:00 AM aprobados, 6 pasos por ejemplo, sin guardar alarmas |
| Mocha, spec inicio.js | 1 caso aprobado |
| Evidencia por paso | Capturas antes/después de cada paso y tras acciones; se verificaron imágenes con 06 y entradas intermedias |
| Allure HTML | 4 aprobados, 0 fallos: smoke Cucumber, 2 variantes de hora y smoke Mocha; capturas dentro de cada paso |
| JUnit XML | Generado, sin errores ni fallos |
| Sintaxis JavaScript y configuración remota | Comprobadas; carga de configuración BrowserStack con valores de prueba, sin conexión remota |

Se corrigió un problema de carga de steps Cucumber en rutas Windows con espacios. La configuración expande los archivos antes de pasarlos al framework.

Se migró todo el código propio a módulos ES (`import`/`export`), incluidas configuraciones, scripts y plantillas. Las variantes de Reloj se controlan desde `examples/alarma.feature`; las horas no están fijadas en los steps ni el Page Object. Los títulos del Scenario Outline incluyen sus parámetros para que Allure distinga cada fila.

Repositorio de entrega: https://github.com/agustinmend/FinalQAII (rama `main`).

La validación usa un smoke de infraestructura. Aún no se conoce la app del examen y no se validaron sus requisitos funcionales.

## Pendiente de validación externa

- **Jenkins:** localhost:8080 responde y pide inicio de sesión. El Jenkinsfile está preparado, pero no se creó ni ejecutó un job ni se comprobó su sintaxis con el validador autenticado de Jenkins.
- **BrowserStack:** no se subió APK ni se inició sesión remota. Requiere cuenta, usuario/access key, APK y modelo/versión del catálogo.
- **Aplicación del examen:** configurar APK o paquete/actividad, inspeccionar y escribir sus casos cuando el docente la entregue.

Guías: `README.md` y `docs/JENKINS.md`.
