// Pipeline desde SCM o pegada en "Pipeline script" usando PROJECT_DIR.
def ejecutar(String comando) {
    if (isUnix()) { sh comando }
    else { bat comando.replace('npm ', 'npm.cmd ').replace('npx ', 'npx.cmd ') }
}

def enProyecto(Closure trabajo) {
    dir(params.PROJECT_DIR?.trim() ?: env.WORKSPACE) { trabajo() }
}

pipeline {
    agent any
    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timestamps()
        timeout(time: 25, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }
    parameters {
        choice(name: 'TARGET', choices: ['local', 'browserstack'], description: 'Local requiere un emulador ya iniciado y visible para el usuario del agente Jenkins.')
        string(name: 'PROJECT_DIR', defaultValue: '', description: 'Vacío: checkout scm. Sin Git: ruta absoluta del proyecto en el equipo del agente.')
        string(name: 'TAGS', defaultValue: '@smoke', description: 'Expresión Cucumber, por ejemplo @smoke o @login and not @pendiente.')
        string(name: 'APP_PATH', defaultValue: '', description: 'APK local: apps/examen.apk o ruta absoluta. Vacío: usa paquete y actividad.')
        string(name: 'APP_PACKAGE', defaultValue: 'com.google.android.deskclock', description: 'Paquete Android para ejecutar sin APK.')
        string(name: 'APP_ACTIVITY', defaultValue: 'com.android.deskclock.DeskClock', description: 'Actividad inicial de la app instalada.')
        string(name: 'ANDROID_UDID', defaultValue: 'emulator-5554', description: 'Identificador de adb devices.')
        string(name: 'BROWSERSTACK_CREDENTIALS_ID', defaultValue: 'browserstack-credentials', description: 'Credentials de Jenkins: tipo Username with password (usuario + access key).')
        string(name: 'BROWSERSTACK_APP_ID', defaultValue: '', description: 'bs:// obtenido al subir la APK a App Automate.')
        string(name: 'BROWSERSTACK_DEVICE', defaultValue: '', description: 'Modelo exacto del catálogo App Automate.')
        string(name: 'BROWSERSTACK_OS_VERSION', defaultValue: '', description: 'Versión disponible para ese modelo, mínimo Android 15 para el examen.')
        booleanParam(name: 'PUBLISH_ALLURE', defaultValue: false, description: 'Activa si tienes Allure Jenkins Plugin y la herramienta Allure configurados. El HTML se genera y archiva de todas formas.')
    }
    environment {
        CI = 'true'
        APPIUM_EXTERNAL = 'false'
        ANDROID_VERSION = ''
        CUCUMBER_PUBLISH_QUIET = 'true'
    }
    stages {
        stage('Código') {
            steps {
                script {
                    if (params.PROJECT_DIR?.trim()) {
                        enProyecto {
                            if (!fileExists('package.json')) error('PROJECT_DIR no contiene el proyecto.')
                        }
                    } else {
                        checkout scm
                    }
                }
            }
        }
        stage('Dependencias') {
            steps {
                script {
                    enProyecto {
                        ejecutar('node --version')
                        ejecutar('java -version')
                        ejecutar('npm ci --no-audit --no-fund')
                    }
                }
            }
        }
        stage('Pruebas mobile') {
            steps {
                script {
                    enProyecto {
                        ejecutar('npm run clean:allure')
                        // Las variables evitan interpolar expresiones de tags en el shell.
                        withEnv(["CUCUMBER_TAGS=${params.TAGS}",
                                 "BROWSERSTACK_BUILD_NAME=QAII-${env.JOB_NAME}-${env.BUILD_NUMBER}"]) {
                            env.TESTS_STARTED = 'true'
                            if (params.TARGET == 'browserstack') {
                                withCredentials([usernamePassword(credentialsId: params.BROWSERSTACK_CREDENTIALS_ID,
                                    usernameVariable: 'BROWSERSTACK_USER', passwordVariable: 'BROWSERSTACK_KEY')]) {
                                    ejecutar('npm run test:bstack')
                                }
                            } else {
                                ejecutar('npm run doctor')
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
                    enProyecto {
                        // Publicar evidencia también si falla una prueba.
                        catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                            ejecutar('npm run allure:generate')
                        }
                        catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                            junit testResults: 'reports/junit/*.xml', allowEmptyResults: false
                        }
                        if (params.PUBLISH_ALLURE && fileExists('allure-results')) {
                            catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                                allure includeProperties: false, results: [[path: 'allure-results']], reportBuildPolicy: 'ALWAYS'
                            }
                        }
                        archiveArtifacts artifacts: 'allure-results/**,allure-report/**,reports/junit/**,logs/**', allowEmptyArchive: true
                    }
                }
            }
        }
    }
}
