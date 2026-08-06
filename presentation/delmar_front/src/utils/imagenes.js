// Restricciones y preparación de imágenes antes de subirlas. El peso y los
// tipos tienen que coincidir con los del backend
// (service/src/config/upload.js): acá se valida para avisar al instante, pero
// el servidor es el que decide de verdad.

export const pesoMaximoMB = 5
const pesoMaximoBytes = pesoMaximoMB * 1024 * 1024

// Lista explícita en vez de "image/*": deja fuera SVG, que puede traer scripts
// dentro y no aporta nada como foto de receta.
const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']
const nombresLegibles = 'JPG, PNG o WebP'

// Las fotos se muestran a 224px de alto en el detalle y a ~300px en las
// tarjetas, así que 1600px deja margen de sobra incluso en pantallas densas.
const ladoMaximo = 1600
const calidad = 0.82
const tipoSalida = 'image/webp'

export function validarTipo(file) {
  if (!file) return 'No se seleccionó ningún archivo'
  if (!tiposPermitidos.includes(file.type)) {
    return `El archivo debe ser una imagen ${nombresLegibles}`
  }
  return null
}

export function validarPeso(file) {
  if (file.size > pesoMaximoBytes) {
    const pesoMB = (file.size / 1024 / 1024).toFixed(1)
    return `La imagen pesa ${pesoMB} MB y el máximo es ${pesoMaximoMB} MB`
  }
  return null
}

function conExtensionWebp(nombre) {
  return `${nombre.replace(/\.[^.]+$/, '')}.webp`
}

/**
 * Reduce la imagen a `ladoMaximo` y la reencoda en WebP. Una foto de celular
 * de 4 MB queda en torno a 250 KB, que es lo que realmente se necesita para el
 * tamaño en que se muestra.
 *
 * Ante cualquier problema devuelve el archivo original: es preferible subir la
 * foto pesada a que el usuario no pueda subirla.
 */
export async function redimensionarImagen(file) {
  try {
    // `imageOrientation` aplica la rotación del EXIF, que traen casi todas las
    // fotos de celular. Sin eso, al pasar por el canvas quedan giradas.
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })

    const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * escala)
    canvas.height = Math.round(bitmap.height * escala)

    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, tipoSalida, calidad))

    // Si no se ganó nada (imagen ya chica o muy comprimida), se deja la original.
    if (!blob || blob.size >= file.size) return file

    return new File([blob], conExtensionWebp(file.name), { type: tipoSalida })
  } catch {
    return file
  }
}
