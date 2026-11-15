# Academia del Espíritu — app del estudiante v1.7.4

**Versión de compatibilidad** (sobre la v1.7.3, sin cambios de función).

## El problema

Hay teléfonos viejos que **instalan** la app pero al abrirla quedan en
**pantalla en blanco**: su WebView (el motor interno que corre la app;
en Android 7–9 lo da Chrome) nunca se actualizó y no entiende el
JavaScript moderno con que se compilaba la app. La pantalla de
arranque es solo un contenedor vacío: si el código no corre, no se ve
nada, para siempre.

## El arreglo

La compilación ahora produce **dos paquetes**:

- El moderno, con el destino rebajado a ES2017: un WebView con
  módulos (Chrome 61+) pero sintaxis vieja lo corre directo.
- El clásico (plugin legacy de Vite): SystemJS + polyfills de
  core-js para motores sin módulos o más viejos todavía (objetivo:
  Android 7+ / Chrome 55+).

El teléfono elige solo el que puede correr; en los teléfonos al día
no se nota ninguna diferencia. La APK crece (los datos se compilan
dos veces): es el precio de la compatibilidad.

## Cómo se prueba

Instalar esta versión **en el teléfono que daba la pantalla en
blanco**. Si abre, esta queda como la forma de compilar de aquí en
adelante. Si ni así abre, el motor de ese teléfono está por debajo
del piso posible y el camino es actualizar Chrome / «Android System
WebView» en ese teléfono.

## Aplicación

Descomprimir sobre `~/Descargas/academia`, commit y push, y correr el
workflow «Construir APK Academia del Espíritu» (sigue siendo manual
salvo que se aplique el parche de disparo automático). El
`package-lock.json` nuevo es parte del cambio: trae el plugin legacy
para que `npm ci` lo instale en GitHub.
