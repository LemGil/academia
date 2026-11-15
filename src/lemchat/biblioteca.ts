// Biblioteca al conectar (v1.7.3, pedido de LemGil): un alumno nuevo
// no recibía las academias ya publicadas — el buzón guarda 30 días y
// la cercanía solo entregaba en el momento de publicar. Ahora, al
// conectar, el teléfono del maestro ofrece los ids de su biblioteca
// y el del alumno pide solo los que le faltan; el maestro los re-firma
// y los envía por la misma vía de paquetes que ya archiva sola.

/** Los ids ofrecidos que este teléfono aún no tiene, sin duplicados y
 *  en el orden de la oferta. Función pura: el servicio la usa al
 *  cruzar la oferta del maestro con el catálogo local. */
export function idsQueFaltan(ofrecidos: string[], locales: string[]): string[] {
  const tengo = new Set(locales)
  const vistos = new Set<string>()
  const faltan: string[] = []
  for (const id of ofrecidos) {
    if (vistos.has(id)) continue
    vistos.add(id)
    if (!tengo.has(id)) faltan.push(id)
  }
  return faltan
}
