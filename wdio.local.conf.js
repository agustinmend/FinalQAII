import { statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { configurarSuite } from './wdio.shared.conf.js';

const projectDir = dirname(fileURLToPath(import.meta.url));

export function configurarLocal(framework) {
  const app = process.env.APP_PATH?.trim();
  const appPackage = process.env.APP_PACKAGE?.trim();
  const appActivity = process.env.APP_ACTIVITY?.trim();
  const udid = process.env.ANDROID_UDID?.trim() || 'emulator-5554';
  const version = process.env.ANDROID_VERSION?.trim();
  const port = Number(process.env.APPIUM_PORT || 4723);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('APPIUM_PORT debe ser un entero entre 1 y 65535.');
  }

  const android = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': udid,
    'appium:udid': udid,
    'appium:newCommandTimeout': 300,
    'appium:autoGrantPermissions': true,
  };

  if (version) android['appium:platformVersion'] = version;

  if (app || (!appPackage && !appActivity)) {
    const apkPath = resolve(projectDir, app || 'apps/examen.apk');
    if (!statSync(apkPath, { throwIfNoEntry: false })?.isFile()) {
      throw new Error('APK no encontrada en ' + apkPath + '. Colócala en apps/examen.apk o define APP_PATH en .env.');
    }
    android['appium:app'] = apkPath;
  } else {
    if (!appPackage || !appActivity) {
      throw new Error('Para usar una app instalada, completa APP_PACKAGE y APP_ACTIVITY.');
    }
    android['appium:appPackage'] = appPackage;
    android['appium:appActivity'] = appActivity;
  }

  const servidorExterno = process.env.APPIUM_EXTERNAL === 'true';

  return {
    ...configurarSuite(framework),
    hostname: '127.0.0.1',
    port,
    path: '/',
    capabilities: [android],
    services: servidorExterno ? [] : [['appium', {
      args: { address: '127.0.0.1', port },
      logPath: 'logs',
    }]],
  };
}
