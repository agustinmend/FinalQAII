import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser } from '@wdio/globals';
import { addAttachment } from '@wdio/allure-reporter';

const projectDir = dirname(fileURLToPath(import.meta.url));
if (existsSync(resolve(projectDir, '.env'))) process.loadEnvFile(resolve(projectDir, '.env'));

let capturando = false;
let numeroCaptura = 0;

async function capturarPantalla(nombre) {
    if (capturando) return;
    capturando = true;
    try {
        const imagen = await browser.takeScreenshot();
        await addAttachment(`${++numeroCaptura}. ${nombre}`, Buffer.from(imagen, 'base64'), 'image/png');
    } catch (error) {
        console.warn(`No se pudo capturar la pantalla: ${error.message}`);
    } finally {
        capturando = false;
    }
}

const capabilities = {
    platformName: 'Android',
    'appium:deviceName': process.env.ANDROID_UDID || 'emulator-5554',
    'appium:udid': process.env.ANDROID_UDID || 'emulator-5554',
    'appium:automationName': 'UiAutomator2',
    'appium:newCommandTimeout': 300,
    'appium:autoGrantPermissions': true,
};

if (process.env.ANDROID_VERSION?.trim()) capabilities['appium:platformVersion'] = process.env.ANDROID_VERSION.trim();
if (process.env.APP_PATH?.trim()) {
    capabilities['appium:app'] = resolve(projectDir, process.env.APP_PATH.trim());
} else {
    if (process.env.APP_PACKAGE?.trim()) capabilities['appium:appPackage'] = process.env.APP_PACKAGE.trim();
    if (process.env.APP_ACTIVITY?.trim()) capabilities['appium:appActivity'] = process.env.APP_ACTIVITY.trim();
}

const port = Number(process.env.APPIUM_PORT || 4723);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('APPIUM_PORT debe estar entre 1 y 65535.');

export const config = {
    runner: 'local',
    hostname: '127.0.0.1',
    port,
    path: '/',
    specs: ['./features/**/*.feature'],
    maxInstances: 1,
    capabilities: [capabilities],
    logLevel: 'warn',
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 1,
    framework: 'cucumber',
    services: process.env.APPIUM_EXTERNAL === 'true' ? [] : [['appium', {
        args: { address: '127.0.0.1', port },
    }]],
    reporters: [
        'spec',
        ['junit', {
            outputDir: 'junit-results',
            outputFileFormat: ({ cid }) => `results-${cid}.xml`,
        }],
        ['allure', {
            outputDir: 'allure-results',
            disableWebdriverStepsReporting: true,
            disableWebdriverScreenshotsReporting: true,
            useCucumberStepReporter: true,
        }],
    ],
    cucumberOpts: {
        // Expandir los archivos evita problemas con espacios en rutas Windows.
        import: readdirSync(resolve(projectDir, 'features/step_definitions'), { recursive: true })
            .filter((file) => file.endsWith('.js'))
            .map((file) => resolve(projectDir, 'features/step_definitions', file)),
        timeout: 60000,
        strict: true,
        ...(process.env.CUCUMBER_TAGS?.trim() ? { tags: process.env.CUCUMBER_TAGS.trim() } : {}),
    },
    beforeSession: async (_config, caps) => {
        if (caps['appium:app']) {
            if (!statSync(caps['appium:app'], { throwIfNoEntry: false })?.isFile()) throw new Error('Revisa APP_PATH: la APK no existe.');
        } else if (!caps['appium:appPackage'] || !caps['appium:appActivity']) {
            throw new Error('Configura APP_PATH o APP_PACKAGE y APP_ACTIVITY cuando recibas la app del examen.');
        }
    },
    beforeStep: async (step) => {
        await capturarPantalla(`Antes del paso: ${step.text}`);
    },
    afterStep: async (step, _scenario, { passed }) => {
        await capturarPantalla(`${passed ? 'Después del paso' : 'Fallo en el paso'}: ${step.text}`);
    },
    afterCommand: async (comando) => {
        if (['click', 'setValue', 'addValue', 'clearValue', 'back', 'hideKeyboard', 'performActions', 'releaseActions', 'execute'].includes(comando)) {
            await capturarPantalla(`Después de ${comando}`);
        }
    },
};
