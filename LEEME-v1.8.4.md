# Academia del Espíritu — app del estudiante v1.8.4

**El versículo a la vista mientras se escribe la nota**
(pedido de LemGil el 2026-12-17: «al no poder verlo, se me olvida»).

## El cambio

Al tocar ⭐ Guardar sobre un pasaje marcado, la ventana de la nota
ahora muestra, entre la referencia y el campo de escribir, **el
texto del versículo seleccionado**, en cursiva con borde dorado.
Si el pasaje es largo, ese bloque se desplaza sin tapar el campo.

Lo mismo al editar la nota de un guardado desde la lista de
Versículos Revelados: el versículo queda a la vista sobre la nota.

**El pasaje marcado es uno solo en todas las versiones** (segundo
detalle de LemGil, mismo día): un versículo guardado en una
versión lleva su ⭐ también al pasar a otra versión, como el
capítulo leído. Y si se vuelve a guardar el mismo pasaje desde
otra versión, no se duplica en la lista: se actualiza su nota y
queda en la versión actual.

Sin otros cambios: compartir como texto y la tarjeta con sus
colores quedan como en la v1.8.3.

## Verificación

- 91/91 pruebas en verde; compilación completa en verde.
- La prueba de campo es marcar un pasaje en el teléfono y ver el
  versículo sobre el campo de la nota.

## Aplicación

Descomprimir sobre `~/Descargas/academia`, commit y push, y correr
el workflow «Construir APK Academia del Espíritu» (manual). Al
terminar en verde, descargar el artefacto e instalar la APK encima
de la actual: los guardados y el progreso se conservan.
