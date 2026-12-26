// Versículo del día — selección determinista por fecha, sin internet.
// Cada día del año (1..366) elige una referencia de la lista curada;
// el texto se lee de la versión bíblica que el estudiante tenga
// seleccionada en la app, así que el mismo versículo se ve en BES,
// ONBV, RV1909, etc. según su elección.
import { nombreLibro, obtenerCapitulo, type VersionBiblia } from '../biblia/bibliaService'

export interface ReferenciaVersiculo {
  codigo: string
  capitulo: number
  versiculo: number
}

/** Lista curada de versículos para el día a día. Todos existen en el
 *  canon protestante de 66 libros incluido en la app. */
export const VERSICULOS_DEL_DIA: ReferenciaVersiculo[] = [
  { codigo: 'PSA', capitulo: 119, versiculo: 105 }, { codigo: 'JHN', capitulo: 3, versiculo: 16 }, { codigo: 'PSA', capitulo: 23, versiculo: 1 }, { codigo: 'PHP', capitulo: 4, versiculo: 13 }, { codigo: 'ROM', capitulo: 8, versiculo: 28 }, { codigo: 'ISA', capitulo: 41, versiculo: 10 },
  { codigo: 'JER', capitulo: 29, versiculo: 11 }, { codigo: 'PRO', capitulo: 3, versiculo: 5 }, { codigo: 'HEB', capitulo: 11, versiculo: 1 }, { codigo: 'GAL', capitulo: 5, versiculo: 22 }, { codigo: '1JN', capitulo: 4, versiculo: 8 }, { codigo: 'MAT', capitulo: 11, versiculo: 28 },
  { codigo: 'PSA', capitulo: 46, versiculo: 1 }, { codigo: 'ROM', capitulo: 15, versiculo: 13 }, { codigo: 'JOS', capitulo: 1, versiculo: 9 }, { codigo: 'ECC', capitulo: 3, versiculo: 1 }, { codigo: 'COL', capitulo: 3, versiculo: 23 }, { codigo: '2TI', capitulo: 3, versiculo: 16 },
  { codigo: 'PSA', capitulo: 121, versiculo: 1 }, { codigo: 'JHN', capitulo: 14, versiculo: 6 }, { codigo: 'ROM', capitulo: 12, versiculo: 2 }, { codigo: 'PSA', capitulo: 19, versiculo: 14 }, { codigo: '1CO', capitulo: 13, versiculo: 4 }, { codigo: 'MIC', capitulo: 6, versiculo: 8 },
  { codigo: 'PSA', capitulo: 37, versiculo: 5 }, { codigo: 'ISA', capitulo: 40, versiculo: 31 }, { codigo: 'JHN', capitulo: 1, versiculo: 1 }, { codigo: '1PE', capitulo: 5, versiculo: 7 }, { codigo: 'PSA', capitulo: 56, versiculo: 3 }, { codigo: 'HEB', capitulo: 4, versiculo: 12 },
  { codigo: 'ROM', capitulo: 8, versiculo: 38 }, { codigo: 'JAS', capitulo: 1, versiculo: 5 }, { codigo: 'PSA', capitulo: 34, versiculo: 8 }, { codigo: '2CO', capitulo: 5, versiculo: 17 }, { codigo: 'MAT', capitulo: 5, versiculo: 16 }, { codigo: 'EPH', capitulo: 2, versiculo: 8 },
  { codigo: 'PSA', capitulo: 139, versiculo: 14 }, { codigo: 'ACT', capitulo: 1, versiculo: 8 }, { codigo: 'LUK', capitulo: 15, versiculo: 20 }, { codigo: 'TIT', capitulo: 3, versiculo: 5 }, { codigo: 'PSA', capitulo: 90, versiculo: 12 }, { codigo: 'JHN', capitulo: 15, versiculo: 13 },
  { codigo: 'ROM', capitulo: 10, versiculo: 9 }, { codigo: '1TH', capitulo: 5, versiculo: 16 }, { codigo: 'PSA', capitulo: 100, versiculo: 4 }, { codigo: 'PHP', capitulo: 4, versiculo: 6 }, { codigo: 'ISA', capitulo: 53, versiculo: 5 }, { codigo: 'MRK', capitulo: 12, versiculo: 30 },
  { codigo: '2PE', capitulo: 3, versiculo: 9 }, { codigo: 'PSA', capitulo: 51, versiculo: 10 }, { codigo: 'JHN', capitulo: 8, versiculo: 32 }, { codigo: 'PSA', capitulo: 145, versiculo: 9 }, { codigo: 'HEB', capitulo: 13, versiculo: 8 }, { codigo: 'ROM', capitulo: 5, versiculo: 8 },
  { codigo: 'MAT', capitulo: 6, versiculo: 33 }, { codigo: 'PSA', capitulo: 103, versiculo: 1 }, { codigo: 'COL', capitulo: 1, versiculo: 17 }, { codigo: '1JN', capitulo: 1, versiculo: 9 }, { codigo: 'ISA', capitulo: 55, versiculo: 6 }, { codigo: 'PHP', capitulo: 2, versiculo: 3 },
  { codigo: 'JHN', capitulo: 10, versiculo: 10 }, { codigo: 'PSA', capitulo: 27, versiculo: 1 }, { codigo: 'ROM', capitulo: 6, versiculo: 23 }, { codigo: 'EPH', capitulo: 6, versiculo: 11 }, { codigo: 'MAT', capitulo: 22, versiculo: 39 }, { codigo: 'PSA', capitulo: 118, versiculo: 24 },
  { codigo: 'LUK', capitulo: 11, versiculo: 9 }, { codigo: '1CO', capitulo: 10, versiculo: 31 }, { codigo: 'ISA', capitulo: 43, versiculo: 19 }, { codigo: 'JHN', capitulo: 6, versiculo: 35 }, { codigo: 'PSA', capitulo: 84, versiculo: 11 }, { codigo: 'HEB', capitulo: 10, versiculo: 25 },
  { codigo: 'PRO', capitulo: 18, versiculo: 10 }, { codigo: 'ROM', capitulo: 8, versiculo: 18 }, { codigo: '2TI', capitulo: 1, versiculo: 7 }, { codigo: 'PSA', capitulo: 42, versiculo: 11 }, { codigo: 'MAT', capitulo: 5, versiculo: 14 }, { codigo: 'JAS', capitulo: 4, versiculo: 8 },
  { codigo: 'ISA', capitulo: 61, versiculo: 1 }, { codigo: 'LUK', capitulo: 6, versiculo: 38 }, { codigo: '1PE', capitulo: 3, versiculo: 15 }, { codigo: 'PSA', capitulo: 73, versiculo: 26 }, { codigo: 'JHN', capitulo: 17, versiculo: 3 }, { codigo: 'ROM', capitulo: 1, versiculo: 16 },
  { codigo: 'EPH', capitulo: 4, versiculo: 32 }, { codigo: 'PSA', capitulo: 33, versiculo: 11 }, { codigo: 'COL', capitulo: 3, versiculo: 17 }, { codigo: 'MAT', capitulo: 4, versiculo: 4 }, { codigo: 'HEB', capitulo: 12, versiculo: 2 }, { codigo: 'PSA', capitulo: 95, versiculo: 6 },
  { codigo: 'JHN', capitulo: 13, versiculo: 34 }, { codigo: '1JN', capitulo: 4, versiculo: 19 }, { codigo: 'ISA', capitulo: 26, versiculo: 3 }, { codigo: 'PHP', capitulo: 3, versiculo: 14 }, { codigo: 'PSA', capitulo: 16, versiculo: 11 }, { codigo: 'ROM', capitulo: 3, versiculo: 23 },
  { codigo: 'LUK', capitulo: 1, versiculo: 37 }, { codigo: 'GEN', capitulo: 1, versiculo: 1 }, { codigo: 'PSA', capitulo: 150, versiculo: 6 }, { codigo: '1TI', capitulo: 4, versiculo: 12 }, { codigo: 'JHN', capitulo: 3, versiculo: 30 }, { codigo: 'EPH', capitulo: 3, versiculo: 20 },
  { codigo: 'PSA', capitulo: 40, versiculo: 1 }, { codigo: 'MAT', capitulo: 7, versiculo: 7 }, { codigo: 'ROM', capitulo: 14, versiculo: 8 }, { codigo: 'ISA', capitulo: 58, versiculo: 11 }, { codigo: 'LUK', capitulo: 2, versiculo: 14 }, { codigo: 'PSA', capitulo: 29, versiculo: 11 },
  { codigo: 'JHN', capitulo: 4, versiculo: 24 }, { codigo: 'COL', capitulo: 4, versiculo: 6 }, { codigo: 'HEB', capitulo: 11, versiculo: 6 }, { codigo: 'PSA', capitulo: 25, versiculo: 4 }, { codigo: '1CO', capitulo: 3, versiculo: 11 }, { codigo: 'MAT', capitulo: 28, versiculo: 19 },
  { codigo: 'ROM', capitulo: 9, versiculo: 15 }, { codigo: 'PSA', capitulo: 111, versiculo: 10 }, { codigo: 'ACT', capitulo: 16, versiculo: 31 }, { codigo: 'ISA', capitulo: 9, versiculo: 6 }, { codigo: 'JHN', capitulo: 15, versiculo: 5 }, { codigo: 'PSA', capitulo: 104, versiculo: 33 },
  { codigo: 'EPH', capitulo: 5, versiculo: 1 }, { codigo: 'LUK', capitulo: 12, versiculo: 31 }, { codigo: '1PE', capitulo: 2, versiculo: 9 }, { codigo: 'PSA', capitulo: 18, versiculo: 1 }, { codigo: 'MAT', capitulo: 9, versiculo: 38 }, { codigo: 'JHN', capitulo: 11, versiculo: 25 },
  { codigo: 'ROM', capitulo: 11, versiculo: 33 }, { codigo: 'PSA', capitulo: 147, versiculo: 1 }, { codigo: 'HEB', capitulo: 6, versiculo: 19 }, { codigo: 'ISA', capitulo: 54, versiculo: 10 }, { codigo: 'PHP', capitulo: 1, versiculo: 21 }, { codigo: 'LUK', capitulo: 15, versiculo: 11 },
  { codigo: 'PSA', capitulo: 92, versiculo: 1 }, { codigo: 'COL', capitulo: 2, versiculo: 6 }, { codigo: 'MAT', capitulo: 18, versiculo: 20 }, { codigo: 'JHN', capitulo: 8, versiculo: 12 }, { codigo: 'PSA', capitulo: 65, versiculo: 11 }, { codigo: 'ROM', capitulo: 7, versiculo: 25 },
  { codigo: 'EPH', capitulo: 1, versiculo: 3 }, { codigo: 'ISA', capitulo: 30, versiculo: 15 }, { codigo: 'LUK', capitulo: 19, versiculo: 10 }, { codigo: 'PSA', capitulo: 136, versiculo: 1 }, { codigo: 'JHN', capitulo: 16, versiculo: 33 }, { codigo: 'HEB', capitulo: 12, versiculo: 28 },
  { codigo: 'PSA', capitulo: 77, versiculo: 13 }, { codigo: 'MAT', capitulo: 25, versiculo: 34 }, { codigo: 'ROM', capitulo: 4, versiculo: 21 }, { codigo: 'COL', capitulo: 3, versiculo: 12 }, { codigo: 'PSA', capitulo: 49, versiculo: 15 }, { codigo: 'ISA', capitulo: 45, versiculo: 22 },
  { codigo: 'LUK', capitulo: 22, versiculo: 42 }, { codigo: 'JHN', capitulo: 2, versiculo: 11 }, { codigo: 'PSA', capitulo: 34, versiculo: 1 }, { codigo: 'EPH', capitulo: 6, versiculo: 10 }, { codigo: '1PE', capitulo: 4, versiculo: 10 }, { codigo: 'PSA', capitulo: 143, versiculo: 8 },
  { codigo: 'MAT', capitulo: 11, versiculo: 29 }, { codigo: 'HEB', capitulo: 3, versiculo: 13 }, { codigo: 'ROM', capitulo: 13, versiculo: 14 }, { codigo: 'PSA', capitulo: 121, versiculo: 2 }, { codigo: 'ISA', capitulo: 35, versiculo: 4 }, { codigo: 'LUK', capitulo: 18, versiculo: 1 },
  { codigo: 'JHN', capitulo: 5, versiculo: 24 }, { codigo: 'PSA', capitulo: 19, versiculo: 1 }, { codigo: 'MAT', capitulo: 6, versiculo: 9 }, { codigo: 'HEB', capitulo: 7, versiculo: 25 }, { codigo: 'PSA', capitulo: 8, versiculo: 1 }, { codigo: '1JN', capitulo: 5, versiculo: 13 },
  { codigo: 'ROM', capitulo: 15, versiculo: 5 }, { codigo: 'EPH', capitulo: 2, versiculo: 10 }, { codigo: 'ISA', capitulo: 41, versiculo: 12 }, { codigo: 'LUK', capitulo: 10, versiculo: 42 }, { codigo: 'JHN', capitulo: 7, versiculo: 37 }, { codigo: 'PSA', capitulo: 46, versiculo: 10 },
  { codigo: 'MAT', capitulo: 3, versiculo: 17 }, { codigo: 'HEB', capitulo: 1, versiculo: 9 }, { codigo: 'PSA', capitulo: 85, versiculo: 13 }, { codigo: 'ROM', capitulo: 8, versiculo: 31 }, { codigo: 'PHP', capitulo: 4, versiculo: 4 }, { codigo: 'ISA', capitulo: 25, versiculo: 8 },
  { codigo: 'LUK', capitulo: 4, versiculo: 4 }, { codigo: 'JHN', capitulo: 12, versiculo: 26 }, { codigo: 'PSA', capitulo: 66, versiculo: 16 }, { codigo: 'COL', capitulo: 1, versiculo: 13 }, { codigo: 'MAT', capitulo: 17, versiculo: 5 }, { codigo: 'HEB', capitulo: 13, versiculo: 5 },
  { codigo: 'PSA', capitulo: 54, versiculo: 6 }, { codigo: '1CO', capitulo: 15, versiculo: 58 }, { codigo: 'ROM', capitulo: 8, versiculo: 1 }, { codigo: 'EPH', capitulo: 4, versiculo: 4 }, { codigo: 'LUK', capitulo: 14, versiculo: 33 }, { codigo: 'PSA', capitulo: 23, versiculo: 4 },
  { codigo: 'COL', capitulo: 2, versiculo: 10 }, { codigo: 'MAT', capitulo: 8, versiculo: 2 }, { codigo: 'HEB', capitulo: 10, versiculo: 23 }, { codigo: 'PSA', capitulo: 67, versiculo: 1 }, { codigo: 'ROM', capitulo: 12, versiculo: 21 }, { codigo: 'PHP', capitulo: 4, versiculo: 7 },
  { codigo: 'ISA', capitulo: 57, versiculo: 15 }, { codigo: 'LUK', capitulo: 20, versiculo: 27 }, { codigo: 'JHN', capitulo: 20, versiculo: 28 }, { codigo: 'PSA', capitulo: 31, versiculo: 24 }, { codigo: 'COL', capitulo: 3, versiculo: 20 }, { codigo: 'MAT', capitulo: 24, versiculo: 14 },
  { codigo: 'HEB', capitulo: 9, versiculo: 28 }, { codigo: 'PSA', capitulo: 99, versiculo: 9 }, { codigo: 'ROM', capitulo: 10, versiculo: 17 }, { codigo: 'PHP', capitulo: 4, versiculo: 8 }, { codigo: 'ISA', capitulo: 48, versiculo: 16 }, { codigo: 'LUK', capitulo: 17, versiculo: 5 },
  { codigo: 'JHN', capitulo: 21, versiculo: 21 }, { codigo: 'PSA', capitulo: 44, versiculo: 21 }, { codigo: 'COL', capitulo: 4, versiculo: 2 }, { codigo: 'MAT', capitulo: 19, versiculo: 26 }, { codigo: 'HEB', capitulo: 12, versiculo: 10 }, { codigo: 'PSA', capitulo: 89, versiculo: 1 },
  { codigo: 'ROM', capitulo: 11, versiculo: 36 }, { codigo: 'PHP', capitulo: 4, versiculo: 9 }, { codigo: 'ISA', capitulo: 33, versiculo: 22 }, { codigo: 'LUK', capitulo: 13, versiculo: 3 }, { codigo: 'PSA', capitulo: 28, versiculo: 9 }, { codigo: 'COL', capitulo: 3, versiculo: 3 },
  { codigo: 'MAT', capitulo: 16, versiculo: 24 }, { codigo: 'HEB', capitulo: 13, versiculo: 21 }, { codigo: 'PSA', capitulo: 75, versiculo: 4 }, { codigo: 'ROM', capitulo: 14, versiculo: 12 }, { codigo: 'PHP', capitulo: 2, versiculo: 13 }, { codigo: 'ISA', capitulo: 64, versiculo: 8 },
  { codigo: 'LUK', capitulo: 10, versiculo: 27 }, { codigo: 'COL', capitulo: 3, versiculo: 16 }, { codigo: 'MAT', capitulo: 15, versiculo: 2 }, { codigo: 'HEB', capitulo: 12, versiculo: 1 }, { codigo: 'PSA', capitulo: 86, versiculo: 5 }, { codigo: 'ROM', capitulo: 15, versiculo: 20 },
  { codigo: 'PHP', capitulo: 3, versiculo: 20 }, { codigo: 'ISA', capitulo: 32, versiculo: 17 }, { codigo: 'LUK', capitulo: 11, versiculo: 1 }, { codigo: 'PSA', capitulo: 51, versiculo: 7 }, { codigo: 'COL', capitulo: 4, versiculo: 5 }, { codigo: 'MAT', capitulo: 14, versiculo: 21 },
  { codigo: 'HEB', capitulo: 13, versiculo: 20 }, { codigo: 'PSA', capitulo: 97, versiculo: 7 }, { codigo: 'ROM', capitulo: 13, versiculo: 10 }, { codigo: 'PHP', capitulo: 4, versiculo: 11 }, { codigo: 'ISA', capitulo: 49, versiculo: 15 }, { codigo: 'LUK', capitulo: 21, versiculo: 33 },
  { codigo: 'MAT', capitulo: 13, versiculo: 22 }, { codigo: 'HEB', capitulo: 13, versiculo: 1 }, { codigo: 'PSA', capitulo: 88, versiculo: 11 }, { codigo: 'ROM', capitulo: 14, versiculo: 7 }, { codigo: 'PHP', capitulo: 4, versiculo: 19 }, { codigo: 'ISA', capitulo: 50, versiculo: 10 },
  { codigo: 'LUK', capitulo: 9, versiculo: 20 }, { codigo: 'PSA', capitulo: 57, versiculo: 11 }, { codigo: 'COL', capitulo: 4, versiculo: 12 }, { codigo: 'MAT', capitulo: 12, versiculo: 11 }, { codigo: 'HEB', capitulo: 13, versiculo: 13 }, { codigo: 'PSA', capitulo: 107, versiculo: 19 },
  { codigo: 'ROM', capitulo: 15, versiculo: 14 }, { codigo: 'PHP', capitulo: 4, versiculo: 20 }, { codigo: 'ISA', capitulo: 51, versiculo: 1 }, { codigo: 'LUK', capitulo: 8, versiculo: 36 }, { codigo: 'JHN', capitulo: 1, versiculo: 12 }, { codigo: 'PSA', capitulo: 37, versiculo: 23 },
  { codigo: 'MAT', capitulo: 11, versiculo: 11 }, { codigo: 'JHN', capitulo: 1, versiculo: 9 }, { codigo: 'JHN', capitulo: 21, versiculo: 9 }, { codigo: 'PSA', capitulo: 50, versiculo: 23 }, { codigo: 'GEN', capitulo: 2, versiculo: 2 }, { codigo: 'EXO', capitulo: 20, versiculo: 8 },
  { codigo: 'NUM', capitulo: 6, versiculo: 24 }, { codigo: 'DEU', capitulo: 31, versiculo: 6 }, { codigo: 'JOS', capitulo: 1, versiculo: 8 }, { codigo: 'JDG', capitulo: 6, versiculo: 12 }, { codigo: 'RUT', capitulo: 1, versiculo: 16 }, { codigo: '1SA', capitulo: 16, versiculo: 7 },
  { codigo: '2SA', capitulo: 22, versiculo: 31 }, { codigo: '1KI', capitulo: 8, versiculo: 56 }, { codigo: '2KI', capitulo: 6, versiculo: 16 }, { codigo: '1CH', capitulo: 16, versiculo: 11 }, { codigo: '2CH', capitulo: 7, versiculo: 14 }, { codigo: 'EZR', capitulo: 7, versiculo: 10 },
  { codigo: 'NEH', capitulo: 8, versiculo: 10 }, { codigo: 'EST', capitulo: 4, versiculo: 14 }, { codigo: 'JOB', capitulo: 42, versiculo: 2 }, { codigo: 'PSA', capitulo: 1, versiculo: 1 }, { codigo: 'PSA', capitulo: 2, versiculo: 11 }, { codigo: 'PSA', capitulo: 3, versiculo: 3 },
  { codigo: 'PSA', capitulo: 4, versiculo: 8 }, { codigo: 'PSA', capitulo: 5, versiculo: 12 }, { codigo: 'PSA', capitulo: 7, versiculo: 17 }, { codigo: 'PSA', capitulo: 9, versiculo: 10 }, { codigo: 'PSA', capitulo: 13, versiculo: 5 }, { codigo: 'PSA', capitulo: 14, versiculo: 7 },
  { codigo: 'PSA', capitulo: 15, versiculo: 5 }, { codigo: 'PSA', capitulo: 16, versiculo: 8 }, { codigo: 'PSA', capitulo: 17, versiculo: 15 }, { codigo: 'PSA', capitulo: 18, versiculo: 30 }, { codigo: 'PSA', capitulo: 20, versiculo: 7 }, { codigo: 'PSA', capitulo: 21, versiculo: 13 },
  { codigo: 'PSA', capitulo: 24, versiculo: 7 }, { codigo: 'PSA', capitulo: 25, versiculo: 5 }, { codigo: 'PSA', capitulo: 26, versiculo: 12 }, { codigo: 'PSA', capitulo: 27, versiculo: 13 }, { codigo: 'PSA', capitulo: 28, versiculo: 7 }, { codigo: 'PSA', capitulo: 29, versiculo: 2 },
  { codigo: 'PSA', capitulo: 30, versiculo: 5 }, { codigo: 'PSA', capitulo: 31, versiculo: 14 }, { codigo: 'PSA', capitulo: 32, versiculo: 8 }, { codigo: 'PSA', capitulo: 33, versiculo: 4 }, { codigo: 'PSA', capitulo: 34, versiculo: 18 }, { codigo: 'PSA', capitulo: 35, versiculo: 10 },
  { codigo: 'PSA', capitulo: 36, versiculo: 5 }, { codigo: 'PSA', capitulo: 37, versiculo: 39 }, { codigo: 'PSA', capitulo: 38, versiculo: 15 }, { codigo: 'PSA', capitulo: 39, versiculo: 7 }, { codigo: 'PSA', capitulo: 40, versiculo: 11 }, { codigo: 'PSA', capitulo: 41, versiculo: 3 },
  { codigo: 'PSA', capitulo: 42, versiculo: 2 }, { codigo: 'PSA', capitulo: 43, versiculo: 3 }, { codigo: 'PSA', capitulo: 44, versiculo: 26 }, { codigo: 'PSA', capitulo: 45, versiculo: 17 }, { codigo: 'PSA', capitulo: 46, versiculo: 5 }, { codigo: 'PSA', capitulo: 47, versiculo: 1 },
  { codigo: 'PSA', capitulo: 48, versiculo: 14 }, { codigo: 'PSA', capitulo: 49, versiculo: 20 }, { codigo: 'PSA', capitulo: 50, versiculo: 14 }, { codigo: 'PSA', capitulo: 51, versiculo: 12 }, { codigo: 'PSA', capitulo: 52, versiculo: 9 }, { codigo: 'PSA', capitulo: 53, versiculo: 6 },
  { codigo: 'PSA', capitulo: 54, versiculo: 7 }, { codigo: 'PSA', capitulo: 55, versiculo: 22 }, { codigo: 'PSA', capitulo: 56, versiculo: 13 }, { codigo: 'PSA', capitulo: 57, versiculo: 7 }, { codigo: 'PSA', capitulo: 58, versiculo: 11 }, { codigo: 'PSA', capitulo: 59, versiculo: 9 },
  { codigo: 'PSA', capitulo: 60, versiculo: 5 }, { codigo: 'PSA', capitulo: 61, versiculo: 2 }, { codigo: 'PSA', capitulo: 62, versiculo: 7 }, { codigo: 'PSA', capitulo: 63, versiculo: 11 }, { codigo: 'PSA', capitulo: 64, versiculo: 10 }, { codigo: 'PSA', capitulo: 65, versiculo: 8 },
  { codigo: 'PSA', capitulo: 66, versiculo: 20 }, { codigo: 'PSA', capitulo: 67, versiculo: 7 }, { codigo: 'PSA', capitulo: 68, versiculo: 35 }, { codigo: 'PSA', capitulo: 69, versiculo: 30 }, { codigo: 'PSA', capitulo: 70, versiculo: 5 }, { codigo: 'PSA', capitulo: 71, versiculo: 23 },
  { codigo: 'PSA', capitulo: 72, versiculo: 19 }, { codigo: 'PSA', capitulo: 73, versiculo: 28 }, { codigo: 'PSA', capitulo: 74, versiculo: 2 }, { codigo: 'PSA', capitulo: 75, versiculo: 9 }, { codigo: 'PSA', capitulo: 76, versiculo: 10 }, { codigo: 'PSA', capitulo: 77, versiculo: 20 },
  { codigo: 'PSA', capitulo: 78, versiculo: 4 }, { codigo: 'PSA', capitulo: 79, versiculo: 13 }, { codigo: 'PSA', capitulo: 80, versiculo: 19 }, { codigo: 'PSA', capitulo: 81, versiculo: 13 }, { codigo: 'PSA', capitulo: 82, versiculo: 8 }, { codigo: 'PSA', capitulo: 83, versiculo: 18 },
  { codigo: 'PSA', capitulo: 84, versiculo: 12 }, { codigo: 'PSA', capitulo: 85, versiculo: 10 }, { codigo: 'PSA', capitulo: 86, versiculo: 15 }, { codigo: 'PSA', capitulo: 87, versiculo: 7 }, { codigo: 'PSA', capitulo: 88, versiculo: 13 }, { codigo: 'PSA', capitulo: 89, versiculo: 52 },
]

/** Día del año (1..366) para una fecha dada. */
export function diaDelAnio(fecha: Date): number {
  const inicio = new Date(fecha.getFullYear(), 0, 0)
  const ms = fecha.getTime() - inicio.getTime()
  return Math.floor(ms / 86400000)
}

/** Referencia del versículo del día para una fecha (por defecto, hoy). */
export function versiculoDelDia(fecha: Date = new Date()): ReferenciaVersiculo {
  const indice = (diaDelAnio(fecha) - 1) % VERSICULOS_DEL_DIA.length
  return VERSICULOS_DEL_DIA[indice]
}

export interface VersiculoDelDiaCompleto extends ReferenciaVersiculo {
  referencia: string
  texto: string
}

/** Texto del versículo del día en la versión indicada. */
export async function obtenerVersiculoDelDia(
  version: VersionBiblia,
  fecha: Date = new Date(),
): Promise<VersiculoDelDiaCompleto> {
  const ref = versiculoDelDia(fecha)
  const capitulo = await obtenerCapitulo(version, ref.codigo, ref.capitulo)
  const texto = (capitulo[ref.versiculo - 1] || '').trim()
  return {
    ...ref,
    referencia: `${nombreLibro(version, ref.codigo)} ${ref.capitulo}:${ref.versiculo}`,
    texto,
  }
}
