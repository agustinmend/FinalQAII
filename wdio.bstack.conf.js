import { config as configLocal } from './wdio.conf.js';

const browserstackLocal = process.env.BROWSERSTACK_LOCAL === 'true';

export const config = {
    ...configLocal,
    user: process.env.BROWSERSTACK_USER,
    key: process.env.BROWSERSTACK_KEY,
    hostname: 'hub.browserstack.com',
    protocol: 'https',
    port: 443,
    path: '/wd/hub',
    capabilities: [{
        platformName: 'android',
        'appium:automationName': 'UiAutomator2',
        'appium:autoGrantPermissions': true,
        'appium:newCommandTimeout': 300,
        'appium:app': process.env.BROWSERSTACK_APP_ID,
        'bstack:options': {
            deviceName: process.env.BROWSERSTACK_DEVICE,
            osVersion: process.env.BROWSERSTACK_OS_VERSION,
            projectName: 'Examen QA II',
            buildName: process.env.BROWSERSTACK_BUILD_NAME || 'Examen Mobile',
            sessionName: 'Pruebas Android',
            local: browserstackLocal,
        },
    }],
    services: [['browserstack', { browserstackLocal, testReporting: false }]],
    beforeSession: async () => {
        const faltantes = ['BROWSERSTACK_USER', 'BROWSERSTACK_KEY', 'BROWSERSTACK_APP_ID', 'BROWSERSTACK_DEVICE', 'BROWSERSTACK_OS_VERSION']
            .filter((nombre) => !process.env[nombre]?.trim());
        if (faltantes.length) throw new Error('Completa BrowserStack: ' + faltantes.join(', '));
        if (!/^bs:\/\/\S+$/.test(process.env.BROWSERSTACK_APP_ID.trim())) throw new Error('BROWSERSTACK_APP_ID debe ser el bs:// de tu APK subida.');
    },
};
