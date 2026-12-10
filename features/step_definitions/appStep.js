import { Then } from '@wdio/cucumber-framework';
import { expect } from '@wdio/globals';
import AppPage from '../../pageObjects/appPage.js';

Then('La interfaz Android se puede inspeccionar', async () => {
  const jerarquia = await AppPage.obtenerJerarquia();
  expect(jerarquia).toContain('<hierarchy');
  await AppPage.validarAplicacionActual();
});
