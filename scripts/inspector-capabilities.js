import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { configurarLocal } from '../wdio.local.conf.js';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const config = configurarLocal('cucumber');
const json = JSON.stringify(config.capabilities[0], null, 2);
const output = resolve(projectDir, 'artifacts', 'inspector-capabilities.json');
mkdirSync(resolve(projectDir, 'artifacts'), { recursive: true });
writeFileSync(output, json + '\n');
console.log(`Inspector: http://127.0.0.1:${config.port}/`);
console.log(json);
console.log(`Guardado en ${output}`);
