Feature: Parametrización de la hora de una alarma
  # Ejemplo opcional: queda fuera de features/ para no ejecutarse con otra APK.
  # Para cambiar de las 06:00 a las 07:00 modifica solo la columna hora.
  # Se cancela al final para no dejar alarmas sonando en el dispositivo.

  @reloj @cancelAlarm
  Scenario Outline: Ingresar y comprobar <hora>:<minuto> <periodo> sin guardar la alarma
    Given Estoy en la pestaña de alarmas
    When Abro el formulario de una nueva alarma
    And Ingreso "<hora>" horas y "<minuto>" minutos del período "<periodo>"
    Then El formulario muestra "<hora>":"<minuto>" del período "<periodo>"
    When Cancelo la creación de la alarma
    Then El formulario de alarma está cerrado

    Examples:
      | hora | minuto | periodo |
      | 06   | 00     | AM      |
      | 07   | 00     | AM      |
