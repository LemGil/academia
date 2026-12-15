// Compartir y copiar texto (v1.8.0). En la APK manda el plugin
// oficial de Capacitor: abre la hoja de compartir de Android
// (WhatsApp, Telegram, correo…). En el navegador se usa la Web
// Share API si existe; si no, se copia al portapapeles.

import { Share } from '@capacitor/share'
import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'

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

/** Comparte una imagen PNG (la tarjeta del Versículo Revelado,
 *  v1.8.1). En la APK se escribe en la caché y se comparte el
 *  archivo; en el navegador, Web Share con archivo si se puede y
 *  si no, se descarga. Devuelve true si la hoja se abrió. */
export async function compartirImagen(
  blob: Blob, nombreArchivo: string, titulo?: string,
): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) {
      const base64 = await new Promise<string>((resolve, reject) => {
        const lector = new FileReader()
        lector.onload = () => resolve(String(lector.result).split(',')[1] ?? '')
        lector.onerror = () => reject(new Error('lectura'))
        lector.readAsDataURL(blob)
      })
      const escrito = await Filesystem.writeFile({
        path: nombreArchivo,
        data: base64,
        directory: Directory.Cache,
      })
      await Share.share({ title: titulo, files: [escrito.uri], dialogTitle: 'Compartir tarjeta' })
      return true
    }
    const archivo = new File([blob], nombreArchivo, { type: 'image/png' })
    if (navigator.canShare?.({ files: [archivo] })) {
      await navigator.share({ title: titulo, files: [archivo] })
      return true
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = nombreArchivo
    a.click()
    URL.revokeObjectURL(url)
    return true
  } catch {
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
