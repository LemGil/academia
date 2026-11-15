# Academia del Espíritu — app del estudiante v1.7.3

La versión única que cierra la revisión del lector: trae TODO lo de la
v1.7.2 (que no llegó a aplicarse) más los 13 puntos de la revisión.

## Lo de la v1.7.2 (incluido)

1. Canal TEMAS APOSTÓLICOS: lo nuevo primero, «● Nuevo», leído al salir.
2. Cercanía solo sin internet (política auto/siempre/nunca en Ajustes)
   y se detiene al salir del CHAT.
3. Biblia: pestañas AT|NT, libros por color, temas+versiones en una
   línea, pie en una línea.
4. Academias y Progreso con colores por estado, doble barra y
   termómetro por nivel.

## Lo nuevo de la v1.7.3 (la revisión, puntos 1–13)

- El lector por fin dibuja lo que LemWriter exporta: títulos `#` y
  `####` (la presentación recupera su H1), la alineación se APLICA
  (títulos centrados, párrafos justificados) sin mostrar la directiva,
  separadores `---`, listas numeradas con su numeración (1., I., A.…)
  y enlaces.
- Los recuadros salen como en LemWriter: 📖 Pasaje Bíblico (dorado),
  💡 Idea / Ilustración (celeste), 🎯 Aplicación Práctica (verde),
  📌 Nota Ministerial (rosa) — cada uno con su título y su color.
- Subrayado `<u>`, color y resaltado del texto se conservan.
- Biblia: en Día y Sepia las versiones ya no se pierden en el fondo.
- La línea de temas y versiones queda FIJA junto a la barra del
  título: cambiar de tema o versión sin volver arriba.
- El pie ya no queda separado del menú en teléfonos con gestos.
- Los botones del pie dicen solo «Leído» y «Practicado».
- **Biblioteca al conectar**: al conectar por cercanía, el teléfono
  del maestro ofrece su biblioteca; el del alumno pide solo las
  academias que le faltan y el maestro se las envía firmadas en el
  momento — se archivan solas, sin internet y sin republicar.

## Aplicación

Descomprimir sobre `~/Descargas/academia`, commit y push; el workflow
«Construir APK Academia del Espíritu» corre solo e instala encima.
Un solo commit puede llevar la v1.7.1 + v1.7.2 + v1.7.3 si el push de
las anteriores seguía pendiente: este paquete trae la unión de los
archivos de las tres.
