// Las imágenes de los productos pueden venir como URL (Unsplash) o como ruta
// del proyecto. Las locales se resuelven con los archivos de src/assets.
const imagenesLocales = import.meta.glob('../assets/imageProductos/*', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function formatearPrecio(valor) {
  return valor.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  })
}

// Devuelve la dirección de la imagen del producto, o null si no tiene ninguna.
export function rutaImagen(producto) {
  const valor = producto?.imagen
  if (!valor) return null
  if (valor.startsWith('http')) return valor
  // Las imágenes locales vienen con la ruta del proyecto: buscamos el archivo.
  const nombre = valor.split('/').pop()
  for (const ruta of Object.keys(imagenesLocales)) {
    if (ruta.endsWith(nombre)) return imagenesLocales[ruta]
  }
  return valor
}

export const categorias = ['consola', 'periferico', 'videojuego']
