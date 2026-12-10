import './load-env.js';
import { openAsBlob } from 'node:fs';
import { resolve } from 'node:path';

async function main() {
  const user = process.env.BROWSERSTACK_USER?.trim();
  const key = process.env.BROWSERSTACK_KEY?.trim();
  if (!user || !key) throw new Error('Configura BROWSERSTACK_USER y BROWSERSTACK_KEY en .env o Jenkins Credentials.');
  const path = resolve(process.argv[2] || process.env.APP_PATH || 'apps/examen.apk');
  const file = await openAsBlob(path, { type: 'application/vnd.android.package-archive' });
  const form = new FormData();
  form.append('file', file, 'examen.apk');
  const response = await fetch('https://api-cloud.browserstack.com/app-automate/upload', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${user}:${key}`).toString('base64') },
    body: form,
    signal: AbortSignal.timeout(180000),
  });
  if (!response.ok) throw new Error(`BrowserStack upload HTTP ${response.status}. Revisa credenciales, cuenta y APK.`);
  const data = await response.json();
  if (!data.app_url?.startsWith('bs://')) throw new Error('BrowserStack no devolvió app_url.');
  console.log(`BROWSERSTACK_APP_ID=${data.app_url}`);
  console.log('Copia este valor a .env o al parámetro BROWSERSTACK_APP_ID de Jenkins.');
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
