# Academia del Espíritu — app del estudiante v1.8.2

**Color variable en la tarjeta del Versículo Revelado** (pedido de
LemGil, 2026-12-15: «¿No se podrá tener la opción de variar el
color de la tarjeta? De lo contrario, me gusta más la verde»).

Incluye todo lo de la v1.8.1 (la tarjeta con imagen); si aún no
aplicaste aquella, esta la sustituye.

## Qué trae

- Al tocar **🖼️ Tarjeta** ya no comparte directo: abre la **vista
  previa** de la tarjeta con el selector de color debajo.
- Cuatro colores: **Verde** (petróleo, el preferido de LemGil y el
  que sale de entrada), **Tierra** (semilla), **Azul noche** y
  **Vino**. Tocar uno redibuja la vista previa al instante.
- La app **recuerda el último color usado** para la próxima tarjeta.
- Botón **📤 Compartir** en la misma ventana; Cancelar cierra sin
  compartir nada.

## Piezas

- `src/biblia/tarjetaRevelado.ts`: temas de color de la tarjeta.
- `src/lectura/Biblia.tsx`: vista previa y selector de color.
- `src/index.css`: estilos del selector.
- Lo demás, igual que la v1.8.1 (tarjeta, logo, compartir imagen).

## Verificación

- 91/91 pruebas en verde.
- Compilación completa (`tsc` + Vite, con paquete legacy) en verde.

## Aplicación

Descomprimir sobre `~/Descargas/academia`, commit y push, y correr
el workflow «Construir APK Academia del Espíritu» (manual). Al
terminar en verde, descargar el artefacto e instalar la APK encima
de la actual: los guardados y el progreso se conservan.
