import { driver, expect } from '@wdio/globals';

class AppPage {
  // Agrega aquí los getters de la pantalla y sus métodos de acción.

  async obtenerJerarquia() {
    return driver.getPageSource();
  }

  async validarAplicacionActual() {
    // Si se indicó un paquete, comprueba que la app y no otra pantalla está abierta.
    const paquete = driver.capabilities['appium:appPackage'] || driver.capabilities.appPackage;
    if (paquete) {
      expect(await driver.getCurrentPackage()).toBe(paquete);
    }
  }
}

export default new AppPage();
