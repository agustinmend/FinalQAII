import { $, expect } from '@wdio/globals';

// Ejemplo para la versión de Reloj instalada; inspecciona otra APK antes de reutilizarlo.
class AlarmPage {
  get alarmTab() { return $('id=com.google.android.deskclock:id/tab_menu_alarm'); }
  get addButton() { return $('~Add alarm'); }
  get modeButton() { return $('id=com.google.android.deskclock:id/material_timepicker_mode_button'); }
  get cancelBtn() { return $('id=com.google.android.deskclock:id/material_timepicker_cancel_button'); }
  get hourContainer() { return $('id=com.google.android.deskclock:id/material_hour_text_input'); }
  get minuteContainer() { return $('id=com.google.android.deskclock:id/material_minute_text_input'); }
  get hourInput() { return $('//*[@resource-id="com.google.android.deskclock:id/material_hour_text_input"]//android.widget.EditText'); }
  get minuteInput() { return $('//*[@resource-id="com.google.android.deskclock:id/material_minute_text_input"]//android.widget.EditText'); }

  periodButton(periodo) {
    return $(`id=com.google.android.deskclock:id/material_clock_period_${periodo.toLowerCase()}_button`);
  }

  async openAlarmTab() {
    await this.alarmTab.waitForDisplayed({ timeout: 10000 });
    await this.alarmTab.click();
  }

  async openAlarmForm() {
    await this.addButton.click();
    await this.cancelBtn.waitForDisplayed({ timeout: 10000 });
    if (!(await this.hourContainer.isExisting())) await this.modeButton.click();
    await this.hourContainer.waitForDisplayed({ timeout: 10000 });
  }

  async enterTime(hora, minuto, periodo) {
    if (!/^\d{1,2}$/.test(hora) || Number(hora) < 1 || Number(hora) > 12) throw new Error('La hora debe estar entre 01 y 12.');
    if (!/^\d{1,2}$/.test(minuto) || Number(minuto) > 59) throw new Error('Los minutos deben estar entre 00 y 59.');
    if (!['AM', 'PM'].includes(periodo)) throw new Error('El período debe ser AM o PM.');
    await this.hourContainer.click();
    await this.hourInput.setValue(hora);
    await this.minuteContainer.click();
    await this.minuteInput.setValue(minuto);
    if (await this.periodButton(periodo).isExisting()) await this.periodButton(periodo).click();
  }

  async expectTime(hora, minuto, periodo) {
    await this.hourContainer.click();
    await expect(this.hourInput).toHaveText(hora.padStart(2, '0'));
    await this.minuteContainer.click();
    await expect(this.minuteInput).toHaveText(minuto.padStart(2, '0'));
    if (await this.periodButton(periodo).isExisting()) {
      await expect(this.periodButton(periodo)).toHaveAttribute('checked', 'true');
    }
  }

  async cancelAlarm() {
    await this.cancelBtn.click();
  }
}

export default new AlarmPage();
