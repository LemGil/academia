# Academia del Espíritu — app del estudiante v1.8.3

**Arreglo: la tarjeta daba error al intentar compartir**
(reportado por LemGil el 2026-12-15, probando la v1.8.2).

## La causa

Para entregar la imagen a WhatsApp y demás, Android exige que la
app registre un **FileProvider** (el permiso de paso del archivo).
El plugin de compartir lo busca con la autoridad
`com.lemgil.academia.fileprovider`, pero el manifiesto de la app no
lo declaraba — el archivo de rutas (`res/xml/file_paths.xml`, con la
caché permitida) existía, faltaba el registro. Sin eso, Android
rechaza el archivo y compartir falla. Compartir como texto no se
afectaba, porque no lleva archivo.

## El arreglo

- `android/app/src/main/AndroidManifest.xml`: registro del
  FileProvider con la autoridad que busca el plugin y las rutas de
  `file_paths.xml`.
- `src/lectura/Biblia.tsx`: si compartir la tarjeta fallara por
  otra causa, la app lo avisa en vez de quedarse callada.

Sin cambios de función: la tarjeta, sus colores y todo lo demás
quedan como en la v1.8.2.

## Verificación

- 91/91 pruebas en verde; compilación completa en verde.
- La prueba de campo es compartir una tarjeta por WhatsApp en el
  teléfono: debe abrir la hoja de compartir con la imagen.

## Aplicación

Descomprimir sobre `~/Descargas/academia`, commit y push, y correr
el workflow «Construir APK Academia del Espíritu» (manual). Al
terminar en verde, descargar el artefacto e instalar la APK encima
de la actual: los guardados y el progreso se conservan.
