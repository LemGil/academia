// Compartir y copiar texto (v1.8.0). En la APK manda el plugin
// oficial de Capacitor: abre la hoja de compartir de Android
// (WhatsApp, Telegram, correo…). En el navegador se usa la Web
// Share API si existe; si no, se copia al portapapeles.

import { Share } from '@capacitor/share'
import { Capacitor } from '@capacitor/core'

/** Comparte texto. Devuelve true si la hoja se abrió; false si el
 *  estudiante canceló o no hay forma de compartir en este aparato. */
export async function compartirTexto(texto: string, titulo?: string): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title: titulo, text: texto, dialogTitle: 'Compartir' })
      return true
    }
    if (navigator.share) {
      await navigator.share({ title: titulo, text: texto })
      return true
    }
    return false
  } catch {
    // Cancelar la hoja también llega como error: no es un fallo.
    return false
  }
}

/** Copia texto al portapapeles. Devuelve si lo logró. */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}
