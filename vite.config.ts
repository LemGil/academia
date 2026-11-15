import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'

const isCapacitor = process.env.BUILD_TARGET === 'capacitor'

export default defineConfig({
  plugins: [
    react(),
    // Compatibilidad (v1.7.4): hay teléfonos viejos cuyo WebView nunca
    // se actualizó y no corrían el paquete moderno — la app instalaba
    // y quedaba en pantalla en blanco. El plugin genera además el
    // paquete clásico (SystemJS + polyfills de core-js) para motores
    // sin módulos o con sintaxis vieja; los teléfonos al día siguen
    // usando el paquete moderno, sin notar diferencia.
    legacy({
      targets: ['Android >= 7', 'Chrome >= 55'],
      modernPolyfills: true,
    }),
  ],
  // En la APK los archivos se sirven desde file:// : rutas relativas
  base: isCapacitor ? './' : '/',
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1200,
    // El paquete moderno también baja de destino: un WebView con
    // módulos (Chrome 61+) pero sintaxis vieja lo corre directo.
    target: 'es2017',
  },
})
