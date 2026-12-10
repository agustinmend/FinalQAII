import { Given, When, Then, After } from '@wdio/cucumber-framework';
import { expect } from '@wdio/globals';
import AlarmPage from '../../pageObjects/alarmPage.js';

Given('Estoy en la pestaña de alarmas', async () => {
  await AlarmPage.openAlarmTab();
});

When('Abro el formulario de una nueva alarma', async () => {
  await AlarmPage.openAlarmForm();
});

When('Ingreso {string} horas y {string} minutos del período {string}', async (hora, minuto, periodo) => {
  await AlarmPage.enterTime(hora, minuto, periodo);
});

Then('El formulario muestra {string}:{string} del período {string}', async (hora, minuto, periodo) => {
  await AlarmPage.expectTime(hora, minuto, periodo);
});

When('Cancelo la creación de la alarma', async () => {
  await AlarmPage.cancelAlarm();
});

Then('El formulario de alarma está cerrado', async () => {
  await expect(AlarmPage.cancelBtn).not.toExist();
});

After({ tags: '@reloj' }, async () => {
  // Cerrar el formulario también cuando falle una validación, sin guardar alarmas.
  if (await AlarmPage.cancelBtn.isExisting()) await AlarmPage.cancelAlarm();
});
