import './load-env.js';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { configurarLocal } from '../wdio.local.conf.js';

let failures = 0;
function check(name, run) {
  try { console.log(`[OK] ${name}: ${run()}`); }
  catch (error) { failures++; console.error(`[FALTA] ${name}: ${error.message}`); }
}
function command(file, args) {
  return execFileSync(file, args, { encoding: 'utf8', timeout: 30000, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const exe = process.platform === 'win32' ? '.exe' : '';
const adb = sdk ? resolve(sdk, 'platform-tools', 'adb' + exe) : 'adb';
check('Node.js', () => {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (!((major === 22 && minor >= 12) || major >= 24)) throw new Error('Usa Node 22.12+ o 24+.');
  return process.version;
});
check('JAVA_HOME', () => {
  if (!process.env.JAVA_HOME) throw new Error('Define JAVA_HOME con la carpeta del JDK.');
  return command(resolve(process.env.JAVA_HOME, 'bin', 'java' + exe), ['--version']);
});
check('Android SDK', () => {
  if (!sdk || !existsSync(adb)) throw new Error('Define ANDROID_HOME y verifica platform-tools/adb.');
  return sdk;
});
check('Appium y UiAutomator2 locales', () => {
  const appium = JSON.parse(readFileSync(new URL('../node_modules/appium/package.json', import.meta.url), 'utf8'));
  const driver = JSON.parse(readFileSync(new URL('../node_modules/appium-uiautomator2-driver/package.json', import.meta.url), 'utf8'));
  return `Appium ${appium.version}, UiAutomator2 ${driver.version}`;
});
check('ADB', () => command(adb, ['start-server']) || 'servidor disponible');
const udid = process.env.ANDROID_UDID || 'emulator-5554';
check('Emulador conectado', () => {
  const state = command(adb, ['-s', udid, 'get-state']);
  if (state !== 'device') throw new Error('Inicia el AVD desde Android Studio y revisa adb devices.');
  if (command(adb, ['-s', udid, 'shell', 'getprop', 'sys.boot_completed']) !== '1') throw new Error('Espera a que Android termine de arrancar.');
  return udid;
});
check('Android mínimo 15', () => {
  const version = command(adb, ['-s', udid, 'shell', 'getprop', 'ro.build.version.release']);
  const api = Number(command(adb, ['-s', udid, 'shell', 'getprop', 'ro.build.version.sdk']));
  if (api < 35) throw new Error(`Android ${version}, API ${api}. Usa API 35 o superior.`);
  return `${version} (API ${api})`;
});
check('App configurada', () => {
  const caps = configurarLocal('cucumber').capabilities[0];
  if (caps['appium:app']) return caps['appium:app'];
  const pkg = caps['appium:appPackage'];
  const result = command(adb, ['-s', udid, 'shell', 'pm', 'path', pkg]);
  if (!result.startsWith('package:')) throw new Error(`No está instalada ${pkg}.`);
  return pkg;
});
console.log(failures ? `${failures} comprobación(es) pendiente(s).` : 'Entorno local listo. Puedes ejecutar npx wdio run wdio.conf.js');
process.exitCode = failures ? 1 : 0;
