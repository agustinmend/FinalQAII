import { readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import './scripts/load-env.js';
import { capturarPantalla, capturarAccion } from './support/evidence.js';

const projectDir = dirname(fileURLToPath(import.meta.url));

export function configurarSuite(framework) {
  const usaCucumber = framework === 'cucumber';

  const config = {
    runner: 'local',
    maxInstances: 1,
    framework,
    logLevel: 'warn',
    waitforTimeout: 5000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 1,
    afterCommand: capturarAccion,
    reporters: [
      'spec',
      ['junit', { outputDir: 'reports/junit', outputFileFormat: ({ cid }) => `results-${cid}.xml` }],
      ['allure', {
        outputDir: 'allure-results',
        disableWebdriverStepsReporting: true,
        // Adjuntamos capturas con nombre desde support/evidence.js.
        disableWebdriverScreenshotsReporting: true,
        useCucumberStepReporter: usaCucumber,
      }],
    ],
  };

  if (usaCucumber) {
    config.specs = ['./features/**/*.feature'];
    config.cucumberOpts = {
      // Expandir aquí evita el fallo de glob con file:// y espacios en rutas Windows.
      import: readdirSync(resolve(projectDir, 'features/step_definitions'), { recursive: true })
        .filter((file) => file.endsWith('.js'))
        .map((file) => resolve(projectDir, 'features/step_definitions', file)),
      timeout: 60000,
      strict: true,
      ...(process.env.CUCUMBER_TAGS?.trim() ? { tags: process.env.CUCUMBER_TAGS.trim() } : {}),
    };
    config.beforeStep = async (step) => {
      await capturarPantalla(`Antes del paso: ${step.text}`);
    };
    config.afterStep = async (step, _scenario, { passed }) => {
      await capturarPantalla(`${passed ? 'Después del paso' : 'Fallo en el paso'}: ${step.text}`);
    };
  } else {
    config.specs = ['./test/specs/**/*.js'];
    config.mochaOpts = { ui: 'bdd', timeout: 60000 };
    config.beforeTest = async (test) => {
      await capturarPantalla(`Inicio: ${test.title}`);
    };
    config.afterTest = async (test) => {
      await capturarPantalla(`Fin: ${test.title}`);
    };
  }

  return config;
}
