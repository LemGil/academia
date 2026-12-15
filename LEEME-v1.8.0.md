# Academia del Espíritu — app del estudiante v1.8.0

**Versículos Revelados** en la Biblia (pedido de LemGil, 2026-12-14).

## Qué trae

- En la lectura de un capítulo, **tocar un versículo lo marca** en
  dorado. Se pueden marcar varios seguidos para guardar el pasaje
  completo (p. ej. Juan 3:16-18); tocar uno marcado lo desmarca.
- Al marcar aparece la barra de acciones: **⭐ Guardar ·
  📤 Compartir · 📋 Copiar · ✕**.
- Guardar pide la **nota personal** («¿Por qué te fue revelado?»),
  que puede quedar vacía y editarse después.
- Nueva pantalla **⭐ Versículos Revelados** (botón en la vista de
  libros de la Biblia): cada guardado con su referencia, texto,
  versión y nota. Tocar uno lleva al capítulo con el pasaje marcado;
  desde la lista también se comparte, se edita la nota y se quita.
- Los versículos ya guardados llevan su **⭐** en la lectura.
- **Compartir** abre la hoja de Android (WhatsApp y demás) con el
  texto ya formateado: «…» — Juan 3:16-18 (RV1909). La nota personal
  no viaja en el mensaje.
- Todo se guarda **en el teléfono**, como el progreso de lectura:
  sin internet y sin cuenta. Se guarda la referencia con la versión
  en que se marcó; el texto se lee de la Biblia incluida.

## Segunda fase (acordada, no incluida)

Compartir como **tarjeta con imagen** en el formato devocional.

## Piezas

- `src/biblia/versiculosRevelados.ts` (+ pruebas): almacén local,
  referencias y texto para compartir.
- `src/compartir.ts`: compartir/copiar con el plugin oficial
  `@capacitor/share` (nuevo) y respaldo web.
- `src/lectura/Biblia.tsx`: selección, barra, diálogo de nota y
  pantalla de guardados.
- `src/index.css`: estilos de lo anterior.
- `android/`: registro nativo del plugin de compartir
  (`cap sync`); sin esto la hoja de compartir no abre en la APK.

## Verificación

- 86/86 pruebas en verde (8 nuevas de Versículos Revelados).
- Compilación completa (`tsc` + Vite, con paquete legacy) en verde.

## Aplicación

Descomprimir sobre `~/Descargas/academia`, commit y push, y correr
el workflow «Construir APK Academia del Espíritu» (manual). Al
terminar en verde, descargar el artefacto e instalar la APK encima
de la actual: los guardados y el progreso se conservan.
