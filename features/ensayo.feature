Feature: Ensayo de la integración mobile
  # Solo en la rama ensayo-mobile. No se guarda ninguna alarma.
  @ensayo @reloj
  Scenario Outline: Ingresar y comprobar <hora>:<minuto> <periodo>
    Given Estoy en la pestaña de alarmas
    When Abro el formulario de una nueva alarma
    And Ingreso "<hora>" horas y "<minuto>" minutos del período "<periodo>"
    Then El formulario muestra "<hora>":"<minuto>" del período "<periodo>"
    When Cancelo la creación de la alarma
    Then El formulario de alarma está cerrado

    Examples:
      | hora | minuto | periodo |
      | 06   | 00     | AM      |
      | 07   | 30     | AM      |
