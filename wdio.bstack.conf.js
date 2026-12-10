import { configurarSuite } from './wdio.shared.conf.js';

const requeridas = [
  'BROWSERSTACK_USER', 'BROWSERSTACK_KEY', 'BROWSERSTACK_APP_ID',
  'BROWSERSTACK_DEVICE', 'BROWSERSTACK_OS_VERSION',
];

const faltantes = requeridas.filter((nombre) => !process.env[nombre]?.trim());
if (faltantes.length > 0) {
  throw new Error('Completa estas variables de BrowserStack: ' + faltantes.join(', '));
}

const appId = process.env.BROWSERSTACK_APP_ID.trim();
if (!/^bs:\/\/\S+$/.test(appId)) {
  throw new Error('BROWSERSTACK_APP_ID debe ser el bs:// que devuelve App Automate.');
}

const browserstackLocal = process.env.BROWSERSTACK_LOCAL === 'true';

export const config = {
  ...configurarSuite('cucumber'),
  user: process.env.BROWSERSTACK_USER.trim(),
  key: process.env.BROWSERSTACK_KEY.trim(),
  hostname: 'hub.browserstack.com',
  protocol: 'https',
  port: 443,
  path: '/wd/hub',
  capabilities: [{
    platformName: 'android',
    'appium:automationName': 'UiAutomator2',
    'appium:app': appId,
    'bstack:options': {
      deviceName: process.env.BROWSERSTACK_DEVICE.trim(),
      osVersion: process.env.BROWSERSTACK_OS_VERSION.trim(),
      projectName: 'QA II - Examen Appium',
      buildName: process.env.BROWSERSTACK_BUILD_NAME || 'Examen Appium',
      sessionName: 'Pruebas Android',
      local: browserstackLocal,
    },
  }],
  services: [['browserstack', { browserstackLocal, testReporting: false }]],
};
