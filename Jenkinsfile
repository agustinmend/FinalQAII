def ejecutar(String comando) {
    if (isUnix()) { sh comando }
    else { bat comando.replace('npm ', 'npm.cmd ').replace('npx ', 'npx.cmd ') }
}

pipeline {
    agent any
    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timeout(time: 25, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }
    parameters {
        booleanParam(name: 'EJECUTAR_PRUEBAS', defaultValue: false, description: 'Activar cuando estén la app y los escenarios del examen. Desactivado: solo comprueba checkout, dependencias y configuraciones.')
        choice(name: 'TARGET', choices: ['local', 'browserstack'], description: 'Dónde ejecutar las pruebas mobile.')
        string(name: 'TAGS', defaultValue: '@ensayo', description: 'Tag del feature; vacío ejecuta todos los escenarios.')
        string(name: 'APP_PATH', defaultValue: '', description: 'Ruta absoluta de la APK en el agente Jenkins, solo modo local.')
        string(name: 'APP_PACKAGE', defaultValue: 'com.google.android.deskclock', description: 'Paquete de una app ya instalada, solo modo local.')
        string(name: 'APP_ACTIVITY', defaultValue: 'com.android.deskclock.DeskClock', description: 'Actividad de una app ya instalada, solo modo local.')
        string(name: 'ANDROID_UDID', defaultValue: 'emulator-5554', description: 'Identificador de adb devices.')
        string(name: 'BROWSERSTACK_CREDENTIALS_ID', defaultValue: 'browserstack-credentials', description: 'Credentials de tipo Username with password: usuario + access key.')
        string(name: 'BROWSERSTACK_APP_ID', defaultValue: '', description: 'bs:// de la APK subida a App Automate.')
        string(name: 'BROWSERSTACK_DEVICE', defaultValue: '', description: 'Modelo exacto disponible en App Automate.')
        string(name: 'BROWSERSTACK_OS_VERSION', defaultValue: '', description: 'Versión disponible para el modelo, Android 15 o superior.')
        booleanParam(name: 'PUBLISH_ALLURE', defaultValue: false, description: 'Activar si Allure Jenkins Plugin y Allure Commandline están configurados.')
    }
    environment {
        CI = 'true'
        APPIUM_EXTERNAL = 'false'
        CUCUMBER_PUBLISH_QUIET = 'true'
    }
    stages {
        stage('Código desde GitHub') {
            steps { checkout scm }
        }
        stage('Preparación') {
            steps {
                script {
                    ejecutar('node --version')
                    ejecutar('java -version')
                    ejecutar('npm ci --no-audit --no-fund')
                    ejecutar('node --input-type=module -e "await import(\'./wdio.conf.js\'); await import(\'./wdio.bstack.conf.js\'); console.log(\'Configuraciones cargadas\')"')
                }
            }
        }
        stage('Pruebas mobile') {
            when { expression { params.EJECUTAR_PRUEBAS } }
            steps {
                script {
                    ejecutar('npm run clean:allure')
                    env.TESTS_STARTED = 'true'
                    withEnv(["CUCUMBER_TAGS=${params.TAGS}", "BROWSERSTACK_BUILD_NAME=QAII-${env.BUILD_NUMBER}"]) {
                        if (params.TARGET == 'browserstack') {
                            withCredentials([usernamePassword(credentialsId: params.BROWSERSTACK_CREDENTIALS_ID,
                                usernameVariable: 'BROWSERSTACK_USER', passwordVariable: 'BROWSERSTACK_KEY')]) {
                                ejecutar('npm run test:bstack')
                            }
                        } else {
                            // Esta rama solo ensaya Reloj. Funciona aunque el formulario antiguo llegue vacío.
                            withEnv(["APP_PACKAGE=${params.APP_PACKAGE?.trim() ?: 'com.google.android.deskclock'}",
                                     "APP_ACTIVITY=${params.APP_ACTIVITY?.trim() ?: 'com.android.deskclock.DeskClock'}"]) {
                                ejecutar('npm test')
                            }
                        }
                    }
                }
            }
        }
    }
    post {
        always {
            script {
                if (env.TESTS_STARTED == 'true') {
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') { ejecutar('npm run allure:generate') }
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') { junit testResults: 'junit-results/*.xml', allowEmptyResults: false }
                    if (params.PUBLISH_ALLURE && fileExists('allure-results')) {
                        catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                            allure results: [[path: 'allure-results']], reportBuildPolicy: 'ALWAYS'
                        }
                    }
                    archiveArtifacts artifacts: 'allure-results/**,allure-report/**,junit-results/**', allowEmptyArchive: true
                } else {
                    echo 'No se ejecutaron pruebas mobile. Revisa el resultado de la etapa Preparación.'
                }
            }
        }
    }
}
