import { browser } from '@wdio/globals';
import { addAttachment } from '@wdio/allure-reporter';

let capturando = false;
let secuencia = 0;

export async function capturarPantalla(nombre) {
  // takeScreenshot también es un comando: evitar capturas recursivas.
  if (capturando) return;
  capturando = true;
  try {
    const imagen = await browser.takeScreenshot();
    await addAttachment(`${++secuencia}. ${nombre}`, Buffer.from(imagen, 'base64'), 'image/png');
  } catch (error) {
    console.warn(`No se pudo guardar la captura "${nombre}": ${error.message}`);
  } finally {
    capturando = false;
  }
}

const acciones = new Set([
  'click', 'setValue', 'addValue', 'clearValue', 'back',
  'hideKeyboard', 'performActions', 'releaseActions', 'execute',
]);

export async function capturarAccion(comando, _argumentos, _resultado, error) {
  if (!capturando && acciones.has(comando)) {
    await capturarPantalla(`${error ? 'Error durante' : 'Después de'} ${comando}`);
  }
}
