import { expect } from '@wdio/globals';
import AppPage from '../../pageObjects/appPage.js';

describe('Inicio de la aplicación', () => {
  it('Permite inspeccionar la interfaz Android', async () => {
    const jerarquia = await AppPage.obtenerJerarquia();
    expect(jerarquia).toContain('<hierarchy');
    await AppPage.validarAplicacionActual();
  });
});
